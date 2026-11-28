// Course banks, loaded only when a course is first opened (each items.json is several MB).
module.exports = {
  mec100: () => ({ course: require('./engine/mec100/course.json'), items: require('./engine/mec100/items.json'), mistakes: require('./engine/mec100/mistakes.json') }),
  ith100: () => ({ course: require('./engine/ith100/course.json'), items: require('./engine/ith100/items.json'), mistakes: require('./engine/ith100/mistakes.json') }),
};
