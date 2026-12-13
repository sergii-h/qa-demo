import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ITask, { TaskStatus, TaskPriority } from '../../interfaces/ITask';
import { IMessageErrorResponse } from '../../interfaces/IApiError';
import { TasksTable } from '../tasksTable/tasksTable';
import { fetchCallsWithMethod, mockFetchResponse, releaseDeferredResponse } from '../../test-utils/mockFetch';

vi.stubGlobal('fetch', vi.fn());

describe('CreateTaskModal integration', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('Create task tests', () => {
    it('should create task with all values, send correct POST request and add new task to the list after successful response', async () => {
      // given
      const createTaskData: ITask = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [createTaskData] },
          ],
          POST: {
            body: createTaskData,
          },
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));

      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      await user.type(screen.getByTestId('create-task-description-input'), createTaskData.description);
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${createTaskData.id}`)).toHaveTextContent(createTaskData.title);
      });

      expect(globalThis.fetch).toHaveBeenNthCalledWith(1,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'GET',
          body: undefined,
          headers: { 'Content-Type': 'application/json' },
        },
      );

      expect(globalThis.fetch).toHaveBeenNthCalledWith(2,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'POST',
          body: JSON.stringify({
            title: createTaskData.title,
            description: createTaskData.description,
            status: createTaskData.status,
            priority: createTaskData.priority,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );

      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'GET',
          body: undefined,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should send IN_PROGRESS and LOW when those status and priority options are selected', async () => {
      // given
      const created: ITask = {
        id: 'task-in-progress-low',
        title: 'Active task',
        description: 'Needs attention',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [created] },
          ],
          POST: { body: created, status: 201 },
        },
      });

      render(<TasksTable />);
      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), 'Active task');
      await user.type(screen.getByTestId('create-task-description-input'), 'Needs attention');
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId('status-dropdown-option-IN_PROGRESS'));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId('priority-dropdown-option-LOW'));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(2,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'POST',
          body: JSON.stringify({
            title: 'Active task',
            description: 'Needs attention',
            status: 'IN_PROGRESS',
            priority: 'LOW',
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should create task with required values, send correct POST request and add new task to the list after successful response', async () => {
      // given
      const createTaskData: ITask = {
        id: 'task-124',
        title: 'Test Task',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [createTaskData] },
          ],
          POST: {
            body: createTaskData,
          },
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));

      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${createTaskData.id}`)).toHaveTextContent(createTaskData.title);
      });

      expect(globalThis.fetch).toHaveBeenNthCalledWith(2,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'POST',
          body: JSON.stringify({
            title: createTaskData.title,
            description: createTaskData.description,
            status: createTaskData.status,
            priority: createTaskData.priority,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should allow successful creation after invalid title is corrected', async () => {
      // given
      const createTaskData: ITask = {
        id: 'task-130',
        title: 'Corrected title',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [createTaskData] },
          ],
          POST: {
            body: createTaskData,
            status: 201,
          },
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), 'a'.repeat(101));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Title must not exceed 100 characters');
      });
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);

      // when
      await user.clear(screen.getByTestId('create-task-title-input'));
      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      expect(screen.queryByTestId('title-error')).not.toBeInTheDocument();
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${createTaskData.id}`)).toHaveTextContent(createTaskData.title);
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(2,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'POST',
          body: JSON.stringify({
            title: 'Corrected title',
            description: '',
            status: 'TODO',
            priority: 'HIGH',
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should not create a task when create form is closed without saving, and should reset form on reopen', async () => {
      // given
      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: [] },
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), 'Temporary title');
      await user.type(screen.getByTestId('create-task-description-input'), 'Temporary description');

      // when
      await user.click(screen.getByTestId('close-button'));

      // then
      expect(screen.queryByText('Temporary title')).not.toBeInTheDocument();

      // when
      await user.click(screen.getByTestId('add-task-button'));

      // then
      expect(screen.getByTestId('create-task-title-input')).toHaveValue('');
      expect(screen.getByTestId('create-task-description-input')).toHaveValue('');
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    });

    it('should allow retry and create task after initial POST failure', async () => {
      // given
      const createTaskData: ITask = {
        id: 'task-456',
        title: 'Retry Task',
        description: 'Retry Description',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [createTaskData] },
          ],
          POST: [
            {
              body: null,
              status: 500,
            },
            {
              body: createTaskData,
              status: 201,
            },
          ],
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      await user.type(screen.getByTestId('create-task-description-input'), createTaskData.description);
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toBeVisible();
      });
      expect(screen.getByTestId('create-task-title-input')).toBeVisible();

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByTestId(`task-title-${createTaskData.id}`)).toHaveTextContent(createTaskData.title);
      });
    });

    it.each([
      { testCase: 'HTTP 500', refreshGetResponse: { body: null, status: 500 } },
      { testCase: 'network error', refreshGetResponse: { body: null, reject: 'Refresh failed' } },
    ])('should close create form when refresh GET fails with $testCase after successful POST', async ({ refreshGetResponse }) => {
      // given
      const createTaskData: ITask = {
        title: 'Task with refresh failure',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      };
      const createdTask: ITask = {
        id: 'task-778',
        ...createTaskData,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            refreshGetResponse,
          ],
          POST: {
            body: createdTask,
            status: 201,
          },
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(3,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'GET',
          body: undefined,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it.each([
      { testCase: 'HTTP 400', postResponse: { body: { message: 'Request failed with 400' } satisfies IMessageErrorResponse, status: 400 } },
      { testCase: 'HTTP 500', postResponse: { body: { message: 'Request failed with 500' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', postResponse: { body: null, reject: true } },
    ])('should display generic error on create form when POST request is rejected with $testCase', async ({ postResponse }) => {
      // given
      const createTaskData: ITask = {
        title: 'Invalid Task',
        description: 'Some description',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: [] },
          POST: postResponse,
        },
      });

      render(<TasksTable />);

      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), createTaskData.title);
      await user.type(screen.getByTestId('create-task-description-input'), createTaskData.description);
      await user.click(screen.getByTestId('status-dropdown'));
      await user.click(screen.getByTestId(`status-dropdown-option-${createTaskData.status}`));
      await user.click(screen.getByTestId('priority-dropdown'));
      await user.click(screen.getByTestId(`priority-dropdown-option-${createTaskData.priority}`));

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Failed to create task. Please try again.');
      });
      expect(screen.getByTestId('create-task-title-input')).toBeVisible();
    });

    it('should disable submit when the title is empty and enable it when the title has a value', async () => {
      // given
      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: [] },
        },
      });

      render(<TasksTable />);

      // when
      await user.click(screen.getByTestId('add-task-button'));

      // then
      expect(screen.getByTestId('create-button')).toBeDisabled();

      // when
      await user.type(screen.getByTestId('create-task-title-input'), 'Named task');

      // then
      expect(screen.getByTestId('create-button')).toBeEnabled();
    });

    it('should send TODO and MEDIUM when status and priority are left unchanged', async () => {
      // given
      const created: ITask = {
        id: 'task-defaults',
        title: 'Default fields',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [created] },
          ],
          POST: { body: created, status: 201 },
        },
      });

      render(<TasksTable />);
      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), created.title);

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenNthCalledWith(2,
        expect.stringContaining('/v1/tasks'),
        {
          method: 'POST',
          body: JSON.stringify({
            title: created.title,
            description: '',
            status: TaskStatus.TODO,
            priority: TaskPriority.MEDIUM,
          }),
          headers: { 'Content-Type': 'application/json' },
        },
      );
    });

    it('should disable submit while the create request is in progress', async () => {
      // given
      const created: ITask = {
        id: 'task-pending',
        title: 'Pending task',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [created] },
          ],
          POST: { body: created, status: 201, defer: true },
        },
      });

      render(<TasksTable />);
      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), created.title);

      // when
      const creating = user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('create-button')).toBeDisabled();
      });

      releaseDeferredResponse();
      await creating;
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
    });

    it('should send one create request when create is clicked twice', async () => {
      // given
      const created: ITask = {
        id: 'task-once',
        title: 'Once task',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: [
            { body: [] },
            { body: [created] },
          ],
          POST: { body: created, status: 201, defer: true },
        },
      });

      render(<TasksTable />);
      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), created.title);
      const createButton = screen.getByTestId('create-button');

      // when
      act(() => {
        fireEvent.click(createButton);
        fireEvent.click(createButton);
      });

      // then
      await waitFor(() => {
        expect(fetchCallsWithMethod('POST')).toHaveLength(1);
      });

      releaseDeferredResponse();
      await waitFor(() => {
        expect(screen.queryByTestId('create-task-title-input')).not.toBeInTheDocument();
      });
    });

    it('should keep the create form open when POST reports that the title already exists', async () => {
      // given
      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: [] },
          POST: {
            body: { message: "Task with title 'Taken' already exists" } satisfies IMessageErrorResponse,
            status: 409,
          },
        },
      });

      render(<TasksTable />);
      await user.click(screen.getByTestId('add-task-button'));
      await user.type(screen.getByTestId('create-task-title-input'), 'Taken');

      // when
      await user.click(screen.getByTestId('create-button'));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('title-error')).toHaveTextContent('Task with this title already exists');
      });
      expect(screen.getByTestId('create-task-title-input')).toBeVisible();
    });
  });
});
