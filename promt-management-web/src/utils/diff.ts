export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  content: string;
  lineNumber: {
    left?: number;
    right?: number;
  };
}

export function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  const result: DiffLine[] = [];
  let oldIdx = 0;
  let newIdx = 0;

  while (oldIdx < oldLines.length || newIdx < newLines.length) {
    if (oldIdx < oldLines.length && newIdx < newLines.length && oldLines[oldIdx] === newLines[newIdx]) {
      result.push({
        type: 'unchanged',
        content: oldLines[oldIdx],
        lineNumber: { left: oldIdx + 1, right: newIdx + 1 },
      });
      oldIdx++;
      newIdx++;
    } else {
      // Look ahead to find matching lines (simple LCS-like approach)
      let foundMatch = false;
      const maxLookAhead = 5;
      for (let lookOld = 1; lookOld <= maxLookAhead && oldIdx + lookOld < oldLines.length; lookOld++) {
        if (newIdx < newLines.length && oldLines[oldIdx + lookOld] === newLines[newIdx]) {
          // Lines before the match were removed
          for (let k = 0; k < lookOld; k++) {
            result.push({
              type: 'removed',
              content: oldLines[oldIdx + k],
              lineNumber: { left: oldIdx + k + 1 },
            });
          }
          oldIdx += lookOld;
          foundMatch = true;
          break;
        }
      }
      if (!foundMatch) {
        for (let lookNew = 1; lookNew <= maxLookAhead && newIdx + lookNew < newLines.length; lookNew++) {
          if (oldIdx < oldLines.length && oldLines[oldIdx] === newLines[newIdx + lookNew]) {
            // Lines before the match were added
            for (let k = 0; k < lookNew; k++) {
              result.push({
                type: 'added',
                content: newLines[newIdx + k],
                lineNumber: { right: newIdx + k + 1 },
              });
            }
            newIdx += lookNew;
            foundMatch = true;
            break;
          }
        }
      }
      if (!foundMatch && oldIdx < oldLines.length) {
        result.push({
          type: 'removed',
          content: oldLines[oldIdx],
          lineNumber: { left: oldIdx + 1 },
        });
        oldIdx++;
      }
      if (!foundMatch && newIdx < newLines.length) {
        result.push({
          type: 'added',
          content: newLines[newIdx],
          lineNumber: { right: newIdx + 1 },
        });
        newIdx++;
      }
    }
  }

  return result;
}
