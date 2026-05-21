/**
 * Stable pseudo-issue key (PROJECT-NNNN) from UUID — feels like Jira keys without backend.
 */
export function issueKeyForTask(taskId: string, projectPrefix = "PP"): string {
  let h = 5381;
  for (let i = 0; i < taskId.length; i++) {
    h = (Math.imul(33, h) ^ taskId.charCodeAt(i)) >>> 0;
  }
  const n = 1000 + (h % 9000);
  return `${projectPrefix}-${n}`;
}
