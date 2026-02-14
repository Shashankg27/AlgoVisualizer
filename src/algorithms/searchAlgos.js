/**
 * Yields visualization steps: { type, index, found }
 */
export function* linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    yield { type: 'check', index: i, found: arr[i] === target }
    if (arr[i] === target) {
      yield { type: 'done', index: i, found: true }
      return
    }
  }
  yield { type: 'done', index: -1, found: false }
}

/**
 * Assumes sorted array. Yields steps with left, right, mid.
 */
export function* binarySearch(arr, target) {
  let left = 0
  let right = arr.length - 1
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    yield { type: 'check', left, right, mid, found: arr[mid] === target }
    if (arr[mid] === target) {
      yield { type: 'done', index: mid, found: true }
      return
    }
    if (arr[mid] < target) left = mid + 1
    else right = mid - 1
  }
  yield { type: 'done', index: -1, found: false }
}
