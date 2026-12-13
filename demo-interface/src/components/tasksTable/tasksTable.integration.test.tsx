import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ITask, { TaskPriority, TaskStatus } from '../../interfaces/ITask';
import { IMessageErrorResponse } from '../../interfaces/IApiError';
import { mockFetchResponse } from '../../test-utils/mockFetch';
import { TasksTable } from './tasksTable';

vi.stubGlobal('fetch', vi.fn());

describe('TasksTable integration', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('Task table tests', () => {
    it('should render task list with fetched data when the list is first shown', async () => {
      // given
      const tasks: ITask[] = [
        { id: '1', title: 'Task One', status: TaskStatus.TODO, priority: TaskPriority.LOW },
        { id: '2', title: 'Task Two', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM },
      ];

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: tasks },
        },
      });

      // when
      render(<TasksTable />);

      // then
      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/v1/tasks'),
          expect.objectContaining({ method: 'GET' }),
        );
      });
      await waitFor(() => {
        expect(screen.getByTestId('task-title-1')).toHaveTextContent('Task One');
        expect(screen.getByTestId('task-title-2')).toHaveTextContent('Task Two');
      });
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(2);
    });

    it('should display status/priority tags and action buttons for each task', async () => {
      // given
      const tasks: ITask[] = [
        { id: '1', title: 'Task One', status: TaskStatus.TODO, priority: TaskPriority.LOW },
        { id: '2', title: 'Task Two', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM },
        { id: '3', title: 'Task Three', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
      ];

      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: tasks },
        },
      });

      // when
      render(<TasksTable />);

      // then
      await waitFor(() => {
        expect(screen.getByTestId('task-title-1')).toHaveTextContent('Task One');
        expect(screen.getByTestId('task-title-2')).toHaveTextContent('Task Two');
        expect(screen.getByTestId('task-title-3')).toHaveTextContent('Task Three');
      });

      const firstRow = within(screen.getByTestId('task-row-1'));
      expect(firstRow.getByTestId('status-tag-TODO')).toBeVisible();
      expect(firstRow.getByTestId('priority-tag-LOW')).toBeVisible();
      expect(firstRow.getByTestId('info-button-1')).toBeVisible();
      expect(firstRow.getByTestId('edit-button-1')).toBeVisible();
      expect(firstRow.getByTestId('delete-button-1')).toBeVisible();

      const secondRow = within(screen.getByTestId('task-row-2'));
      expect(secondRow.getByTestId('status-tag-IN_PROGRESS')).toBeVisible();
      expect(secondRow.getByTestId('priority-tag-MEDIUM')).toBeVisible();
      expect(secondRow.getByTestId('info-button-2')).toBeVisible();
      expect(secondRow.getByTestId('edit-button-2')).toBeVisible();
      expect(secondRow.getByTestId('delete-button-2')).toBeVisible();

      const thirdRow = within(screen.getByTestId('task-row-3'));
      expect(thirdRow.getByTestId('status-tag-DONE')).toBeVisible();
      expect(thirdRow.getByTestId('priority-tag-HIGH')).toBeVisible();
      expect(thirdRow.getByTestId('info-button-3')).toBeVisible();
      expect(thirdRow.getByTestId('edit-button-3')).toBeVisible();
      expect(thirdRow.getByTestId('delete-button-3')).toBeVisible();
    });

    it('should render empty list state when tasks response is empty', async () => {
      // given
      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: { body: [] },
        },
      });

      // when
      render(<TasksTable />);

      // then
      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/v1/tasks'),
          expect.objectContaining({ method: 'GET' }),
        );
      });
      expect(screen.getByTestId('add-task-button')).toBeVisible();
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(0);
      expect(screen.queryAllByTestId(/^info-button-/)).toHaveLength(0);
      expect(screen.queryAllByTestId(/^edit-button-/)).toHaveLength(0);
      expect(screen.queryAllByTestId(/^delete-button-/)).toHaveLength(0);
    });

    it.each([
      { testCase: 'HTTP 500', getResponse: { body: { message: 'Server error' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', getResponse: { body: null, reject: 'Initial load failed' } },
    ])('should keep create flow available when initial GET tasks request fails with $testCase', async ({ getResponse }) => {
      // given
      mockFetchResponse({
        [`/v1/tasks`]: {
          GET: getResponse,
        },
      });

      // when
      render(<TasksTable />);

      // then
      await waitFor(() => {
        expect(screen.getByTestId('add-task-button')).toBeVisible();
      });
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(0);

      // when
      await user.click(screen.getByTestId('add-task-button'));

      // then
      expect(screen.getByTestId('create-task-title-input')).toBeVisible();
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(0);
    });
  });

  describe('Delete task tests', () => {
    it('should send delete request with selected task ID when delete is triggered and remove task from list after successful delete response', async () => {
      // given
      const tasks: ITask[] = [
        { id: '1', title: 'Delete Me', status: TaskStatus.TODO, priority: TaskPriority.LOW },
        { id: '2', title: 'Keep Me', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
      ];

      mockFetchResponse({
        [`/v1/tasks/1`]: {
          DELETE: { body: {}, status: 204 },
        },
        [`/v1/tasks`]: {
          GET: { body: tasks },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId('task-title-1')).toHaveTextContent('Delete Me');
      });

      // when
      await user.click(screen.getByTestId('delete-button-1'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('task-title-1')).not.toBeInTheDocument();
      });
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/v1/tasks/1'),
        expect.objectContaining({ method: 'DELETE' }),
      );
      expect(screen.getByTestId('task-title-2')).toHaveTextContent('Keep Me');
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(1);
    });

    it.each([
      { testCase: 'HTTP 500', deleteResponse: { body: { message: 'Delete failed' } satisfies IMessageErrorResponse, status: 500 } },
      { testCase: 'network error', deleteResponse: { body: null, reject: true } },
    ])('should keep task in list when delete fails with $testCase', async ({ deleteResponse }) => {
      // given
      const tasks: ITask[] = [
        { id: '1', title: 'Delete Me', status: TaskStatus.TODO, priority: TaskPriority.LOW },
        { id: '2', title: 'Keep Me', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
      ];

      mockFetchResponse({
        [`/v1/tasks/1`]: {
          DELETE: deleteResponse,
        },
        [`/v1/tasks`]: {
          GET: { body: tasks },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId('task-title-1')).toHaveTextContent('Delete Me');
      });

      // when
      await user.click(screen.getByTestId('delete-button-1'));

      // then
      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/v1/tasks/1'),
          expect.objectContaining({ method: 'DELETE' }),
        );
      });
      expect(screen.getByTestId('task-title-1')).toBeVisible();
      expect(screen.getByTestId('task-title-2')).toBeVisible();
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(2);
    });

    it('should allow delete retry after failure and remove task when retry succeeds', async () => {
      // given
      const tasks: ITask[] = [
        { id: '1', title: 'Delete Me', status: TaskStatus.TODO, priority: TaskPriority.LOW },
        { id: '2', title: 'Keep Me', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
      ];

      mockFetchResponse({
        [`/v1/tasks/1`]: {
          DELETE: [
            { body: { message: 'Delete failed' } satisfies IMessageErrorResponse, status: 500 },
            { body: {}, status: 204 },
          ],
        },
        [`/v1/tasks`]: {
          GET: { body: tasks },
        },
      });

      render(<TasksTable />);
      await waitFor(() => {
        expect(screen.getByTestId('task-title-1')).toHaveTextContent('Delete Me');
      });

      // when
      await user.click(screen.getByTestId('delete-button-1'));

      // then
      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/v1/tasks/1'),
          expect.objectContaining({ method: 'DELETE' }),
        );
      });
      expect(screen.getByTestId('task-title-1')).toBeVisible();
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(2);

      // when
      await user.click(screen.getByTestId('delete-button-1'));

      // then
      await waitFor(() => {
        expect(screen.queryByTestId('task-title-1')).not.toBeInTheDocument();
      });
      expect(screen.getByTestId('task-title-2')).toBeVisible();
      expect(screen.queryAllByTestId(/^task-title-/)).toHaveLength(1);
    });
  });
});
