export const defaults = Object.freeze({
  name: 'AFTER HOURS', slogan: 'Stay for the sound',
  audience: 'Люди 20–35 лет: слушатели электронной и альтернативной музыки, коллекционеры винила, гости локальных событий, дизайнеры и все, кому близка современная культура.',
  goal: 'Делать независимую музыкальную культуру ближе и создавать сообщество вокруг внимательного прослушивания.',
  character: 'Ночной, независимый, экспериментальный. Тактильный, атмосферный, уверенный и неформальный.',
  paletteId: 'blue-static', fontId: 'nunito', fontSize: 64, fontWeight: 1000,
  appearanceVersion: 2,
  layoutId: 'poster', previewText: 'После полуночи'
});
export const palettes = {
  'blue-static': {background:'#ffffff', text:'#2444f5', accent:'#2444f5', secondary:'#2444f5', muted:'#465ab0'},
  'acid-tape': {background:'#e8e6e3', text:'#111111', accent:'#e8ef9a', secondary:'#25c8ff', muted:'#4c4b28'},
  'ultraviolet-noise': {background:'#100a23', text:'#f2edff', accent:'#956bff', secondary:'#c3b6e9', muted:'#554b79'}
};
export const fonts = {nunito:'Nunito', unbounded:'Unbounded', golos:'Golos'};

// Set ready: true only after the participant adds and checks their HTML file.
export const stages = Object.freeze([
  {id:'home', label:'Обложка', file:'index.html', ready:true},
  {id:'brief', label:'Бриф', file:'brief.html', ready:true},
  {id:'typography', label:'Шрифты', file:'typography.html', ready:false},
  {id:'color', label:'Цвет', file:'color.html', ready:false},
  {id:'result', label:'Итог', file:'result.html', ready:false}
]);
