import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TasksTable } from '../tasksTable/tasksTable';
import { mockFetchResponse, releaseDeferredResponse } from '../../test-utils/mockFetch';
import ITask, { TaskPriority, TaskStatus } from '../../interfaces/ITask';
import { IMessageErrorResponse } from '../../interfaces/IApiError';

vi.stubGlobal('fetch', vi.fn());

describe('InfoTaskModal integration', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('Info task tests', () => {
    it('should open info form and display task details for all values dataset', async () => {
      // given
      const task: ITask = {
        id: 'task-301',
        title: 'Info task',
        description: 'Info description',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        createdDate: '2024-01-15T10:00:00.000Z',
        updatedDate: '2024-01-16T12:00:00.000Z',
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: true },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('description')).toHaveTextContent('Info description');
      });
      expect(within(screen.getByTestId('status')).getByTestId('status-tag-IN_PROGRESS')).toBeVisible();
      expect(within(screen.getByTestId('priority')).getByTestId('priority-tag-HIGH')).toBeVisible();
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Info task');
      expect(screen.getByTestId('created-date')).toHaveTextContent('1/15/2024, 10:00:00 AM');
      expect(screen.getByTestId('updated-date')).toHaveTextContent('1/16/2024, 12:00:00 PM');
    });

    it('should show Info and a loading spinner while the task request is in progress', async () => {
      // given
      const task: ITask = {
        id: 'task-loading',
        title: 'Loading info',
        description: 'Loading description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: true },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task, defer: true },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      expect(await screen.findByTestId('loading-spinner')).toBeVisible();
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Info');

      releaseDeferredResponse();
      await waitFor(() => {
        expect(screen.getByTestId('modal-title')).toHaveTextContent(task.title);
      });
    });

    it('should open info form and display task details for required only values dataset', async () => {
      // given
      const task: ITask = {
        id: 'task-305',
        title: 'Info required task',
        description: '',
        status: TaskStatus.DONE,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: true },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('description')).toHaveTextContent('No description');
      });
      expect(within(screen.getByTestId('status')).getByTestId('status-tag-DONE')).toBeVisible();
      expect(within(screen.getByTestId('priority')).getByTestId('priority-tag-LOW')).toBeVisible();
      expect(screen.getByTestId('created-date')).toHaveTextContent('N/A');
      expect(screen.getByTestId('updated-date')).toHaveTextContent('N/A');
    });

    it('should close info form on close action', async () => {
      // given
      const task: ITask = {
        id: 'task-302',
        title: 'Closable info task',
        description: 'Closable description',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: false },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);

      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });
      await user.click(screen.getByTestId(`info-button-${task.id}`));
      await waitFor(() => {
        expect(screen.getByTestId('modal-title')).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId('close-button'));

      // then
      expect(screen.queryByTestId('description')).not.toBeInTheDocument();
    });
  });

  describe('UI-006', () => {
    it('should display validated state when external validation returns true', async () => {
      // given
      const task: ITask = {
        id: 'task-306-valid',
        title: 'Valid info task',
        description: 'Valid description',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: true },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('valid')).toBeVisible();
      });
      expect(screen.queryByTestId('notValid')).not.toBeInTheDocument();
    });

    it('should display not-validated state when external validation returns false', async () => {
      // given
      const task: ITask = {
        id: 'task-306',
        title: 'Not valid info task',
        description: 'Not valid description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: false },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('description')).toHaveTextContent('Not valid description');
      });
      expect(screen.getByTestId('notValid')).toBeVisible();
      expect(screen.queryByTestId('valid')).not.toBeInTheDocument();
      expect(within(screen.getByTestId('status')).getByTestId('status-tag-TODO')).toBeVisible();
      expect(within(screen.getByTestId('priority')).getByTestId('priority-tag-MEDIUM')).toBeVisible();
    });

    it.each([
      { testCase: 'HTTP 500', taskGetResponse: { body: { message: 'Request failed with 500' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', taskGetResponse: { body: null, reject: true } },
    ])('should not open info form when task details request fails with $testCase and display generic load task info error', async ({ taskGetResponse }) => {
      // given
      const task: ITask = {
        id: 'task-303',
        title: 'Fallback info task',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: false },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: taskGetResponse,
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('load-error')).toHaveTextContent('Failed to load task info. Please try again.');
      });
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Info');
      expect(screen.queryByTestId('description')).not.toBeInTheDocument();

      await user.click(screen.getByTestId('close-button'));

      expect(screen.queryByTestId('load-error')).not.toBeInTheDocument();
      expect(screen.getByTestId(`task-title-${task.id}`)).toBeVisible();
    });

    it.each([
      { testCase: 'HTTP 500', validationGetResponse: { body: { message: 'Validation failed' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', validationGetResponse: { body: null, reject: true } },
    ])('should show invalid validation sign when validation request fails with $testCase and display generic load task info error', async ({ validationGetResponse }) => {
      // given
      const task: ITask = {
        id: 'task-307',
        title: 'Validation 500 task',
        description: 'Validation 500 description',
        status: TaskStatus.DONE,
        priority: TaskPriority.MEDIUM,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: validationGetResponse,
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('description')).toHaveTextContent(task.description);
      });
      expect(screen.getByTestId('notValid')).toBeVisible();
      expect(screen.queryByTestId('valid')).not.toBeInTheDocument();
      expect(screen.queryByTestId('load-error')).not.toBeInTheDocument();
    });

    it('should show neither validation icon while the validation request is pending', async () => {
      // given
      const task: ITask = {
        id: 'task-308-pending',
        title: 'Pending validation task',
        description: 'Pending validation description',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      };

      mockFetchResponse({
        [`/v1/tasks/isValid/${task.id}`]: {
          GET: { body: true, defer: true },
        },
        [`/v1/tasks/${task.id}`]: {
          GET: { body: task },
        },
        [`/v1/tasks`]: {
          GET: { body: [task] },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId(`info-button-${task.id}`)).toBeVisible();
      });

      // when
      await user.click(screen.getByTestId(`info-button-${task.id}`));

      // then
      await waitFor(() => {
        expect(screen.getByTestId('description')).toHaveTextContent(task.description);
      });
      expect(screen.queryByTestId('valid')).not.toBeInTheDocument();
      expect(screen.queryByTestId('notValid')).not.toBeInTheDocument();

      releaseDeferredResponse();
      await waitFor(() => {
        expect(screen.getByTestId('valid')).toBeVisible();
      });
      expect(screen.queryByTestId('notValid')).not.toBeInTheDocument();
    });
  });
});
