const TeacherController = (() => {
  const sources = Object.freeze({
    T01: 'assets/teacher/teacher_confused.webp',
    T02: 'assets/teacher/teacher_shy.webp',
    T03: 'assets/teacher/teacher_compare.webp',
    T04: 'assets/teacher/teacher_multimeter.webp',
    T05: 'assets/teacher/teacher_point_up.webp',
    T06: 'assets/teacher/teacher_check.webp',
    T07: 'assets/teacher/teacher_point_right.webp',
    T08: 'assets/teacher/teacher_flashlight.webp',
    T09: 'assets/teacher/teacher_think.webp',
    T10: 'assets/teacher/teacher_success.webp',
    T11: 'assets/teacher/teacher_smile.webp',
    T12: 'assets/teacher/teacher_guide.webp',
    T13: 'assets/teacher/teacher_caution.webp',
    T14: 'assets/teacher/teacher_radio.webp'
  });
  const images = new Map();
  const requests = new WeakMap();

  function preloadPose(pose) {
    const src = sources[pose];
    if (!Object.hasOwn(sources, pose)) return Promise.resolve(false);
    if (!images.has(pose)) {
      const image = new Image();
      image.src = src;
      images.set(pose, image.decode().then(() => true, () => false));
    }
    return images.get(pose);
  }

  function preload(poses) {
    return Promise.all(poses.map(preloadPose));
  }

  function show(card, { pose, text }) {
    const picture = card?.querySelector('.common-teacher-img');
    const speech = card?.querySelector('.common-teacher-speech');
    if (!picture || !speech) return;

    const previous = requests.get(picture);
    if (previous?.pose === pose && previous.text === text) return;

    const request = { pose, text };
    requests.set(picture, request);
    const fallback = previous?.fallback ?? picture.getAttribute('src');
    request.fallback = fallback;
    if (speech.textContent !== text) speech.textContent = text;
    return preloadPose(pose).then(available => {
      if (requests.get(picture) !== request) return;
      const source = available ? sources[pose] : fallback;
      if (source && picture.getAttribute('src') !== source) picture.src = source;
    });
  }

  return Object.freeze({ preload, show });
})();
