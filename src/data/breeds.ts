import type { Breed, DogSize } from '../types/dog';

export const SIZE_ORDER: DogSize[] = ['超小型犬', '小型犬', '中型犬', '大型犬'];

export const BREEDS: Breed[] = [
  { id: 'pomeranian', name: 'ポメラニアン', size: '超小型犬', min: 1.4, max: 2.5 },
  { id: 'chihuahua', name: 'チワワ', size: '超小型犬', min: 1.5, max: 3.0 },
  { id: 'yorkshire', name: 'ヨークシャーテリア', size: '超小型犬', min: 1.5, max: 3.0 },
  { id: 'maltese', name: 'マルチーズ', size: '超小型犬', min: 2.0, max: 3.0 },
  { id: 'toypoodle', name: 'トイプードル', size: '超小型犬', min: 3.0, max: 3.0 },
  { id: 'papillon', name: 'パピヨン', size: '小型犬', min: 4.0, max: 4.5 },
  { id: 'miniature-schnauzer', name: 'ミニチュアシュナウザー', size: '小型犬', min: 4.0, max: 8.0 },
  { id: 'dachshund', name: 'ミニチュアダックスフンド', size: '小型犬', min: 4.0, max: 5.0 },
  { id: 'minpin', name: 'ミニチュアピンシャー', size: '小型犬', min: 4.0, max: 6.0 },
  { id: 'cavalier', name: 'キャバリア', size: '小型犬', min: 5.0, max: 8.0 },
  { id: 'shih-tzu', name: 'シーズー', size: '小型犬', min: 5.0, max: 7.0 },
  { id: 'jrt', name: 'ジャックラッセルテリア', size: '小型犬', min: 5.0, max: 6.0 },
  { id: 'pug', name: 'パグ', size: '小型犬', min: 6.0, max: 8.0 },
  { id: 'frenchbulldog', name: 'フレンチブルドッグ', size: '小型犬', min: 8.0, max: 14.0 },
  { id: 'beagle', name: 'ビーグル', size: '中型犬', min: 6.0, max: 9.0 },
  { id: 'shiba', name: '柴犬', size: '中型犬', min: 7.0, max: 11.0 },
  { id: 'corgi', name: 'コーギー', size: '中型犬', min: 9.0, max: 12.0 },
  { id: 'border-collie', name: 'ボーダーコリー', size: '中型犬', min: 16.0, max: 23.0 },
  { id: 'husky', name: 'シベリアンハスキー', size: '大型犬', min: 15.5, max: 28.0 },
  { id: 'samoyed', name: 'サモエド', size: '大型犬', min: 18.0, max: 32.0 },
  { id: 'dalmatian', name: 'ダルメシアン', size: '大型犬', min: 24.0, max: 32.0 },
  { id: 'labrador', name: 'ラブラドールレトリバー', size: '大型犬', min: 25.0, max: 34.0 },
  { id: 'golden', name: 'ゴールデンレトリバー', size: '大型犬', min: 27.0, max: 36.0 },
  { id: 'akita', name: '秋田犬', size: '大型犬', min: 34.0, max: 50.0 },
  { id: 'other', name: 'その他・わからない', size: null, min: null, max: null },
];

export function breedById(id: string): Breed | null {
  return BREEDS.find((b) => b.id === id) ?? null;
}
