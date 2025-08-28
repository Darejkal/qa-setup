/* eslint-disable no-prototype-builtins */

function removeChildrentEmpty(arrTreeData) {
  const removeChildrent = arrTreeData.map((item) => {
    if (item.children.length === 0) {
      delete item.children;
    } else {
      removeChildrentEmpty(item.children);
    }
    return item;
  });
  return removeChildrent;
}

export function treeData(arr = [], item = {}) {
  const tree = [];
  const mappedArr = {};
  let arrElem = [];
  let mappedElem = [];

  // First map the nodes of the array to an object -> create a hash table.
  for (const value of arr) {
    arrElem = value;
    mappedArr[arrElem.id] = arrElem;
    mappedArr[arrElem.id].children = [];
    if (mappedArr[arrElem.id].id === item.id) {
      mappedArr[arrElem.id].isDisabled = true;
    }
  }

  for (const id in mappedArr) {
    if (mappedArr.hasOwnProperty(id)) {
      mappedElem = mappedArr[id];
      // If the element is not at the root level, add it to its parent array of children.
      if (mappedElem.parent_id && mappedArr[mappedElem.parent_id]) {
        mappedArr[mappedElem.parent_id].children.push(mappedElem);
      } else {
        tree.push(mappedElem);
      }
    }
  }
  return removeChildrentEmpty(tree);
}
