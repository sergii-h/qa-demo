import { TaskPriority, TaskStatus } from '../interfaces/ITask';

type TaskTagSeverity = 'info' | 'warning' | 'success' | 'danger';

export const getSeverityForStatus = (status: TaskStatus): TaskTagSeverity => {
    switch (status) {
        case TaskStatus.TODO: return 'info';
        case TaskStatus.IN_PROGRESS: return 'warning';
        case TaskStatus.DONE: return 'success';
    }
};

export const getSeverityForPriority = (priority: TaskPriority): TaskTagSeverity => {
    switch (priority) {
        case TaskPriority.LOW: return 'success';
        case TaskPriority.MEDIUM: return 'warning';
        case TaskPriority.HIGH: return 'danger';
    }
};
