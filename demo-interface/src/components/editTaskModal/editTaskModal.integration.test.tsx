import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ITask, { TaskPriority, TaskStatus } from '../../interfaces/ITask';
import { IMessageErrorResponse } from '../../interfaces/IApiError';
import { TasksTable } from '../tasksTable/tasksTable';
import { fetchCallsWithMethod, mockFetchResponse, releaseDeferredResponse } from '../../test-utils/mockFetch';

vi.stubGlobal('fetch', vi.fn());

describe('EditTaskModal integration', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('Edit task tests', () => {
    const fillEditFormWithStatusAndPriority = async (
      user: ReturnType<typeof userEvent.setup>,
      status: TaskStatus,
      priority: TaskPriority,
    ) => {
      const existingTask: ITask = {
        id: 'task-201',
        title: 'Existing title',
        description: 'Existing description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };
      const updatedTask: ITask = {
        ...existingTask,
        title: 'Updated title',
        description: 'Updated description',
        status,
        priority,
      };

      mockFetchResponse({
        [`/v1/tasks/${existingTask.id}`]: {
          GET: { body: existingTask },
          PUT: { body: updatedTask, status: 200 },
        },
        [`/v1/tasks`]: {
          GET: [{ body: [existingTask] }, { body: [updatedTask] }],
        },
      });

      render(<TasksTable />);

      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${existingTask.id}`)).toHaveTextContent('Existing title');
      });

      await user.click(screen.getByTestId(`edit-button-${existingTask.id}`));

      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toHaveValue('Existing title');
      });

      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), 'Updated title');
      await user.clear(screen.getByTestId('edit-task-description-input'));
      await user.type(screen.getByTestId('edit-task-description-input'), 'Updated description');
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${priority}`));
    };

    it('should update task with modified values, send correct PUT request and show modified task title in the list after successful response when status is DONE and priority is HIGH', async () => {
      // given
      await fillEditFormWithStatusAndPriority(user, TaskStatus.DONE, TaskPriority.HIGH);

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId('task-title-task-201')).toHaveTextContent('Updated title');
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining('/v1/tasks/task-201'),
        {
          method: 'PUT',
          body: JSON.stringify({
            title: 'Updated title',
            description: 'Updated description',
            status: 'DONE',
            priority: 'HIGH',
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should update task with modified values, send correct PUT request and show modified task title in the list after successful response when status is IN_PROGRESS and priority is LOW', async () => {
      // given
      await fillEditFormWithStatusAndPriority(user, TaskStatus.IN_PROGRESS, TaskPriority.LOW);

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId('task-title-task-201')).toHaveTextContent('Updated title');
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining('/v1/tasks/task-201'),
        {
          method: 'PUT',
          body: JSON.stringify({
            title: 'Updated title',
            description: 'Updated description',
            status: 'IN_PROGRESS',
            priority: 'LOW',
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should show a loading spinner while the update request is in progress', async () => {
      // given
      const task: ITask = {
        id: 'task-spinner',
        title: 'Spinner task',
        description: 'Spinner description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };
      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: { body: task, status: 200, defer: true },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${task.id}`)).toHaveTextContent(task.title);
      });
      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toHaveValue(task.title);
      });

      // when
      const saving = user.click(screen.getByTestId('save-button'));

      // then
      expect(await screen.findByTestId('loading-spinner')).toBeVisible();

      releaseDeferredResponse();
      await saving;
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
    });

    it('should show Edit and a loading spinner while the task request is in progress', async () => {
      // given
      const task: ITask = {
        id: 'task-loading',
        title: 'Loading task',
        description: 'Loading description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task, defer: true },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`edit-button-${task.id}`));

      // then
      expect(await screen.findByTestId('loading-spinner')).toBeVisible();
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit');

      releaseDeferredResponse();
      await waitFor(() => {
        expect(screen.getByTestId('modal-title')).toHaveTextContent(`Edit ${task.title}`);
      });
      expect(screen.getByTestId('edit-task-title-input')).toHaveValue(task.title);
    });

    it('should show an empty description when the task has none', async () => {
      // given
      const task: ITask = {
        id: 'task-blank',
        title: 'No description task',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`edit-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-description-input')).toHaveValue('');
      });
    });

    it('should send the loaded description, status, and priority when only the title is edited', async () => {
      // given
      const task: ITask = {
        id: 'task-prefill',
        title: 'Original title',
        description: 'Original description',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
      };
      const savedTask: ITask = {
        ...task,
        title: 'Edited title',
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: { body: savedTask, status: 200 },
        },
        [`/v1/tasks`]: {
          GET: [{ body: [task] }, { body: [savedTask] }],
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });
      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-description-input')).toHaveValue('Original description');
      });

      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), 'Edited title');

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining(`/v1/tasks/${task.id}`),
        {
          method: 'PUT',
          body: JSON.stringify({
            title: 'Edited title',
            description: 'Original description',
            status: TaskStatus.IN_PROGRESS,
            priority: TaskPriority.HIGH,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should send one update request when save is clicked twice', async () => {
      // given
      const task: ITask = {
        id: 'task-once',
        title: 'Once edit',
        description: 'Once description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: { body: task, status: 200, defer: true },
        },
        [`/v1/tasks`]: {
          GET: [{ body: [task] }, { body: [task] }],
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });
      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('save-button')).toBeEnabled();
      });
      const saveButton = screen.getByTestId('save-button');

      // when
      act(() => {
        fireEvent.click(saveButton);
        fireEvent.click(saveButton);
      });

      // then
      await waitFor(() => {
        expect(fetchCallsWithMethod('PUT')).toHaveLength(1);
      });

      releaseDeferredResponse();
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
    });

    it('should update task with removed description', async () => {
      // given
      const existingTask: ITask = {
        id: 'task-210',
        title: 'Task with description',
        description: 'Description to remove',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
      };
      const updatedTask: ITask = {
        ...existingTask,
        description: '',
      };

      mockFetchResponse({
        [`/v1/tasks/${existingTask.id}`]: {
          GET: { body: existingTask },
          PUT: { body: updatedTask, status: 200 },
        },
        [`/v1/tasks`]: {
          GET: [{ body: [existingTask] }, { body: [updatedTask] }],
        },
      });

      render(<TasksTable />);

      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${existingTask.id}`)).toHaveTextContent(existingTask.title);
      });

      await user.click(screen.getByTestId(`edit-button-${existingTask.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-description-input')).toBeVisible();
      });

      await user.clear(screen.getByTestId('edit-task-description-input'));

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${existingTask.id}`)).toHaveTextContent(existingTask.title);
      });

      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining(`/v1/tasks/${existingTask.id}`),
        {
          method: 'PUT',
          body: JSON.stringify({
            title: existingTask.title,
            description: '',
            status: existingTask.status,
            priority: existingTask.priority,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should not modify task when edit form is closed without saving', async () => {
      // given
      const task: ITask = {
        id: 'task-202',
        title: 'Original title',
        description: 'Original description',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);

      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${task.id}`)).toHaveTextContent(task.title);
      });

      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toBeVisible();
      });

      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), 'Unsaved title');

      // when
      await user.click(screen.getByTestId('close-button'));

      // then
      expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      expect(screen.getByTestId(`task-title-${task.id}`)).toHaveTextContent(task.title);
      expect(fetchCallsWithMethod('PUT')).toHaveLength(0);
    });

    it('should proceed with save after user corrects invalid title', async () => {
      // given
      const task: ITask = {
        id: 'task-203',
        title: 'Recover task',
        description: 'Recover description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };
      const correctedTask: ITask = {
        ...task,
        title: 'Recovered title',
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: { body: correctedTask, status: 200 },
        },
        [`/v1/tasks`]: {
          GET: [{ body: [task] }, { body: [correctedTask] }],
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toBeVisible();
      });

      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), 'a'.repeat(101));

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Title must not exceed 100 characters');
      });
      expect(fetchCallsWithMethod('PUT')).toHaveLength(0);

      // when
      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), correctedTask.title);
      expect(screen.queryByTestId('title-error')).not.toBeInTheDocument();
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${task.id}`)).toHaveTextContent('Recovered title');
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining(`/v1/tasks/${task.id}`),
        {
          method: 'PUT',
          body: JSON.stringify({
            title: 'Recovered title',
            description: 'Recover description',
            status: TaskStatus.TODO,
            priority: TaskPriority.MEDIUM,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should disable save when a loaded task title is empty and enable save when a title is entered', async () => {
      // given
      const task: ITask = {
        id: 'task-blank-title',
        title: 'Loaded title',
        description: 'Loaded description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });
      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toHaveValue('Loaded title');
      });
      expect(screen.getByTestId('save-button')).toBeEnabled();
      const titleInput = screen.getByTestId('edit-task-title-input');

      // when
      await user.clear(titleInput);

      // then
      expect(titleInput).toHaveValue('');
      expect(screen.getByTestId('save-button')).toBeDisabled();

      // when
      await user.type(titleInput, 'Named task');

      // then
      expect(screen.getByTestId('save-button')).toBeEnabled();
    });

    it.each([
      { testCase: 'HTTP 500', getTaskResponse: { body: { message: 'Request failed with 500' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', getTaskResponse: { body: null, reject: true } },
    ])('should allow opening edit form when initial GET tasks fails with $testCase', async ({ getTaskResponse }) => {
      // given
      const task: ITask = {
        id: 'task-207',
        title: 'Get error task',
        description: 'Get error description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: getTaskResponse,
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`edit-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toHaveValue('');
      });
      expect(screen.getByTestId('edit-task-description-input')).toHaveValue('');
      expect(screen.getByTestId('save-button')).toBeDisabled();
      expect(screen.getByTestId('status-dropdown')).toHaveTextContent('To Do');
      expect(screen.getByTestId('priority-dropdown')).toHaveTextContent('Medium');
    });

    it.each([
      { testCase: 'HTTP 500', refreshGetResponse: { body: null, status: 500 } },
      { testCase: 'network error', refreshGetResponse: { body: null, reject: 'Refresh failed' } },
    ])('should close edit form when refresh GET fails with $testCase after successful PUT', async ({ refreshGetResponse }) => {
      // given
      const existingTask: ITask = {
        id: 'task-211',
        title: 'Task with refresh failure',
        description: 'Refresh failure description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };
      const updatedTask: ITask = {
        ...existingTask,
        title: 'Updated after refresh failure',
      };

      mockFetchResponse({
        [`/v1/tasks/${existingTask.id}`]: {
          GET: { body: existingTask },
          PUT: { body: updatedTask, status: 200 },
        },
        [`/v1/tasks`]: {
          GET: [
            { body: [existingTask] },
            refreshGetResponse,
          ],
        },
      });

      render(<TasksTable />);

      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${existingTask.id}`)).toBeVisible();
      });

      await user.click(screen.getByTestId(`edit-button-${existingTask.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toHaveValue(existingTask.title);
      });
      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), updatedTask.title);

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(4,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'GET',
          body: undefined,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should allow retry and save task after initial PUT failure', async () => {
      // given
      const task: ITask = {
        id: 'task-205',
        title: 'Retry edit',
        description: 'Retry description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };
      const updatedTask: ITask = {
        ...task,
        title: 'Retry edit updated',
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: [
            { body: { message: 'Temporary failure' } satisfies IMessageErrorResponse, status: 500 },
            { body: updatedTask, status: 200 },
          ],
        },
        [`/v1/tasks`]: {
          GET: [{ body: [task] }, { body: [updatedTask] }],
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('edit-task-title-input')).toBeVisible();
      });
      await user.clear(screen.getByTestId('edit-task-title-input'));
      await user.type(screen.getByTestId('edit-task-title-input'), updatedTask.title);

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('edit-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${task.id}`)).toHaveTextContent(updatedTask.title);
      });
    });

    it.each([
      { testCase: 'HTTP 400', putResponse: { body: { message: 'Request failed with 400' } satisfies IMessageErrorResponse, status: 400 } },
      { testCase: 'HTTP 500', putResponse: { body: { message: 'Request failed with 500' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', putResponse: { body: null, reject: true } },
    ])('should display generic error on edit form when PUT request is rejected with $testCase', async ({ putResponse }) => {
      // given
      const task: ITask = {
        id: 'task-204',
        title: 'Error task',
        description: 'Error description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: putResponse,
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });

      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('save-button')).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Failed to update task. Please try again.');
      });
      expect(screen.getByTestId('edit-task-title-input')).toBeVisible();
    });

    it('should keep the edit form open when PUT reports that the title already exists', async () => {
      // given
      const task: ITask = {
        id: 'task-duplicate',
        title: 'Duplicate edit',
        description: 'Duplicate description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
          PUT: {
            body: { message: "Task with title 'Taken' already exists" } satisfies IMessageErrorResponse,
            status: 409,
          },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`edit-button-${task.id}`)).toBeVisible();
      });
      await user.click(screen.getByTestId(`edit-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('save-button')).toBeEnabled();
      });

      // when
      await user.click(screen.getByTestId('save-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Task with this title already exists');
      });
      expect(screen.getByTestId('edit-task-title-input')).toBeVisible();
    });
  });
});
