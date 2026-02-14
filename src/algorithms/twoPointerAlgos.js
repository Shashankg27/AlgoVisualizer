/**
 * Two pointer visualization steps.
 */

export function* twoSumSorted(arr, target) {
  let left = 0
  let right = arr.length - 1
  while (left < right) {
    const sum = arr[left] + arr[right]
    yield { left, right, sum, found: sum === target }
    if (sum === target) {
      yield { left, right, sum, found: true, done: true }
      return
    }
    if (sum < target) left++
    else right--
  }
  yield { left, right, found: false, done: true }
}

export function* removeDuplicates(arr) {
  if (arr.length <= 1) {
    yield { array: [...arr], left: 0, right: 0, done: true }
    return
  }
  const result = [...arr]
  let left = 0
  for (let right = 1; right < result.length; right++) {
    yield { array: [...result], left, right, phase: 'compare' }
    if (result[right] !== result[left]) {
      left++
      result[left] = result[right]
      yield { array: [...result], left, right, phase: 'copy' }
    }
  }
  yield { array: result.slice(0, left + 1), left, right: result.length - 1, done: true }
}

export function* containerWithMostWater(heights) {
  let left = 0
  let right = heights.length - 1
  let best = 0
  let bestLeft = 0
  let bestRight = 0
  while (left < right) {
    const width = right - left
    const h = Math.min(heights[left], heights[right])
    const area = width * h
    if (area > best) {
      best = area
      bestLeft = left
      bestRight = right
    }
    yield { left, right, area, best, bestLeft, bestRight }
    if (heights[left] < heights[right]) left++
    else right--
  }
  yield { left, right, best, bestLeft, bestRight, done: true }
}

export function* isPalindrome(s) {
  const arr = s.split('')
  let left = 0
  let right = arr.length - 1
  while (left < right) {
    yield { left, right, match: arr[left] === arr[right] }
    if (arr[left].toLowerCase() !== arr[right].toLowerCase()) {
      yield { left, right, match: false, done: true, result: false }
      return
    }
    left++
    right--
  }
  yield { left, right, done: true, result: true }
}
