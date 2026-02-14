/**
 * All sort generators yield { array (copy), i, j, ... } for visualization.
 * They mutate a copy and yield after meaningful steps.
 */

function* swapAndYield(arr, i, j) {
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
  yield { array: [...arr], i, j }
}

export function* bubbleSort(initial) {
  const arr = [...initial]
  const n = arr.length
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      yield { array: [...arr], i: j, j: j + 1, phase: 'compare' }
      if (arr[j] > arr[j + 1]) {
        yield* swapAndYield(arr, j, j + 1)
      }
    }
  }
  yield { array: [...arr], done: true }
}

export function* selectionSort(initial) {
  const arr = [...initial]
  const n = arr.length
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i
    yield { array: [...arr], i, j: minIdx, phase: 'select' }
    for (let j = i + 1; j < n; j++) {
      yield { array: [...arr], i, j, minIdx, phase: 'compare' }
      if (arr[j] < arr[minIdx]) minIdx = j
    }
    if (minIdx !== i) yield* swapAndYield(arr, i, minIdx)
  }
  yield { array: [...arr], done: true }
}

export function* insertionSort(initial) {
  const arr = [...initial]
  const n = arr.length
  for (let i = 1; i < n; i++) {
    const key = arr[i]
    let j = i - 1
    yield { array: [...arr], i, j: i, phase: 'pick' }
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j]
      j--
      yield { array: [...arr], i: j + 1, j: j + 1, phase: 'shift' }
    }
    arr[j + 1] = key
    yield { array: [...arr], i: j + 1, j: i, phase: 'insert' }
  }
  yield { array: [...arr], done: true }
}

function* merge(arr, left, mid, right) {
  const temp = [...arr]
  let i = left
  let j = mid + 1
  let k = left
  while (i <= mid && j <= right) {
    if (temp[i] <= temp[j]) {
      arr[k] = temp[i]
      i++
    } else {
      arr[k] = temp[j]
      j++
    }
    k++
    yield { array: [...arr], left, mid, right, i: k - 1 }
  }
  while (i <= mid) {
    arr[k] = temp[i]
    k++
    i++
    yield { array: [...arr], left, mid, right, i: k - 1 }
  }
  while (j <= right) {
    arr[k] = temp[j]
    k++
    j++
    yield { array: [...arr], left, mid, right, i: k - 1 }
  }
}

function* mergeSortRecurse(arr, left, right) {
  if (left >= right) return
  const mid = Math.floor((left + right) / 2)
  yield { array: [...arr], left, mid, right, phase: 'split' }
  yield* mergeSortRecurse(arr, left, mid)
  yield* mergeSortRecurse(arr, mid + 1, right)
  yield* merge(arr, left, mid, right)
}

export function* mergeSort(initial) {
  const arr = [...initial]
  yield* mergeSortRecurse(arr, 0, arr.length - 1)
  yield { array: [...arr], done: true }
}

function* partitionAndYield(arr, low, high) {
  const pivot = arr[high]
  let i = low - 1
  for (let j = low; j < high; j++) {
    yield { array: [...arr], pivotIndex: high, i: i >= 0 ? i : low, j, phase: 'partition' }
    if (arr[j] <= pivot) {
      i++
      yield* swapAndYield(arr, i, j)
    }
  }
  yield* swapAndYield(arr, i + 1, high)
  return i + 1
}

function* quickSortRecurse(arr, low, high) {
  if (low < high) {
    const pi = yield* partitionAndYield(arr, low, high)
    yield* quickSortRecurse(arr, low, pi - 1)
    yield* quickSortRecurse(arr, pi + 1, high)
  }
}

export function* quickSort(initial) {
  const arr = [...initial]
  yield* quickSortRecurse(arr, 0, arr.length - 1)
  yield { array: [...arr], done: true }
}
