import { TaskPriority, TaskStatus } from '../interfaces/ITask';
import { getSeverityForPriority, getSeverityForStatus } from './taskSeverity';

describe('taskSeverity', () => {
  it('should return info when status is TODO', () => {
    // when
    const result = getSeverityForStatus(TaskStatus.TODO);

    // then
    expect(result).toBe('info');
  });

  it('should return warning when status is IN_PROGRESS', () => {
    // when
    const result = getSeverityForStatus(TaskStatus.IN_PROGRESS);

    // then
    expect(result).toBe('warning');
  });

  it('should return success when status is DONE', () => {
    // when
    const result = getSeverityForStatus(TaskStatus.DONE);

    // then
    expect(result).toBe('success');
  });

  it('should return success when priority is LOW', () => {
    // when
    const result = getSeverityForPriority(TaskPriority.LOW);

    // then
    expect(result).toBe('success');
  });

  it('should return warning when priority is MEDIUM', () => {
    // when
    const result = getSeverityForPriority(TaskPriority.MEDIUM);

    // then
    expect(result).toBe('warning');
  });

  it('should return danger when priority is HIGH', () => {
    // when
    const result = getSeverityForPriority(TaskPriority.HIGH);

    // then
    expect(result).toBe('danger');
  });
});
