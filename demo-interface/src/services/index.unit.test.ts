import * as services from './index';
import { TaskStatus, TaskPriority } from '../interfaces/ITask';

const mockTask = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
};

describe('services', () => {
    let mockFetch: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        mockFetch = vi.fn();
        vi.stubGlobal('fetch', mockFetch);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    describe('createTask', () => {
        it('should throw default error message when response has no message', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                json: () => Promise.resolve({}),
            });

            await expect(services.createTask(mockTask)).rejects.toThrow('Failed to create task');
        });
    });

    describe('updateTask', () => {
        it('should throw default error message when response has no message', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                json: () => Promise.resolve({}),
            });

            await expect(services.updateTask(mockTask.id, mockTask)).rejects.toThrow('Failed to update task');
        });
    });
});
