// Аватар тренера Макана. Эмоции: 'chill', 'hype', 'serious'.
// Пока нарисована только chill — остальные эмоции показывают её же, пока не появятся свои файлы.
const FILES = { chill: 'avatar-3d-chill.webp' };
export function avatar(mood = 'chill', size = 96) {
  const src = FILES[mood] || FILES.chill;
  return `<img class="avatar" src="${src}" width="${size}" height="${size}" alt="Макан" decoding="async">`;
}
