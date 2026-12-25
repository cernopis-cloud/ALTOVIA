import { vehicles, type Vehicle } from './data/vehicles'
import { icon, logo } from './icons'

export const number = (n: number) => String(n).padStart(2, '0')
export const carName = (car: Vehicle) => car.name + ' ' + car.trim
export const get = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) =>
  root.querySelector<T>(q)!
const external = (url: string, title: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ${icon('ne', 14)}</a>`

function credit(car: Vehicle) {
  const author = car.credit
  if (!author) return ''
  const license = author.nc ? 'BY-NC-SA' : 'BY'
  return `<div class="credit">${external(author.url, author.author)} · ${external('https://creativecommons.org/licenses/' + license.toLowerCase() + '/4.0/', 'CC ' + license + ' 4.0')}</div>`
}
function theme(car: Vehicle) {
  const { wall, glow, floor, edge, title, side, dark } = car.studio
  return `--wall:${wall};--glow:${glow};--floor:${floor};--edge:${edge};--title:${title};--side:${side};--ink:${dark ? '#fff' : '#1c1c1d'};--muted:${dark ? '#d4d4d6' : '#625f5c'}`
}
function stats(car: Vehicle) {
  const { power, speed, acceleration } = car.specs
  return `<button class="stats" data-action="specs" aria-label="Все характеристики ${carName(car)}">
    <span class="stats-title">Характеристики ${icon('ne', 17)}</span>
    <span class="numbers">
      <span><strong>${power} <small>л.с.</small></strong><span>Мощность</span></span>
      <span><strong>${acceleration} <small>с</small></strong><span>0–100 км/ч</span></span>
      <span><strong>${speed} <small>км/ч</small></strong><span>Макс. скорость</span></span>
    </span>
  </button>`
}
export function specs(car: Vehicle) {
  const { engine, power, torque, gearbox, drive, acceleration, speed } = car.specs
  return `<div class="sheet-inner">
    <div class="eyebrow">${carName(car)} · ${car.year}${car.id === 'gt2' ? ' · Weissach Package' : ''}</div>
    <h2>Характеристики</h2>
    <dl>${[
      ['Двигатель', engine],
      ['Мощность', power + ' л.с.'],
      ['Крутящий момент', torque + ' Н·м'],
      ['Привод', drive],
      ['Коробка передач', gearbox],
      ['0–100 км/ч', acceleration + ' с'],
      ['Макс. скорость', speed + ' км/ч'],
    ]
      .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
      .join('')}</dl>
    <div class="source">${external(car.source, 'Данные производителя')}</div>
    <div class="attribution">3D-модель и рендеры ${credit(car)}<span>Для студии оптимизированы геометрия и текстуры, настроены материалы и свет.</span></div>
  </div>`
}

export function slide(index: number) {
  const car = vehicles[index]
  const node = document.createElement('section')
  node.className = 'slide ' + (car.studio.dark ? 'dark ' : '') + 'car-' + car.id
  node.dataset.index = String(index)
  node.setAttribute('aria-label', carName(car))
  node.setAttribute('style', theme(car))
  const title = car.id === 'svj' ? 'AVENTADOR' : car.trim.toUpperCase()
  node.innerHTML = `
    <div class="backdrop"></div>
    <svg class="headline" aria-hidden="true" viewBox="-19 0 1038 184" preserveAspectRatio="none">
      <text x="494" y="181" text-anchor="middle" textLength="1000" lengthAdjust="spacingAndGlyphs">${title}</text>
    </svg>
    <div class="rig"><img alt="${carName(car)}" draggable="false" fetchpriority="high" src="${car.posterPath}" class="poster"></div>
    <div class="shade"></div>
    <div class="meta">
      <div class="eyebrow"><span class="flag ${car.country}" aria-hidden="true"></span>${car.name}<i></i><span class="year">${car.year}</span></div>
      <h1>${car.trim}</h1>
    </div>
    ${stats(car)}
    <div class="caption" aria-live="polite"></div>
  `
  return node
}

export function createPage() {
  get('#app').innerHTML = `
    <div id="track">
      <div id="stage" aria-label="3D-автосалон" role="region">
        <div id="slides"></div>
        <header>
          <button class="logo" aria-label="ALTOVIA, к общему плану" data-action="home">${logo}</button>
          <div class="tools">
            <button data-action="models" aria-haspopup="dialog">${icon('menu', 22)} Модели</button>
            <i></i>
            <button data-action="full" aria-label="На весь экран">${icon('expand', 22)}</button>
          </div>
        </header>
        <button data-action="prev" class="arrow prev" aria-label="Предыдущий автомобиль">${icon('arrow', 29)}</button>
        <button data-action="next" class="arrow next" aria-label="Следующий автомобиль">${icon('arrow', 29)}</button>
        <div class="center">
          <nav aria-label="Выбор автомобиля">
            <span class="current">01</span>
            <div class="ticks">${vehicles.map((car, i) => `<button data-index="${i}" aria-label="${carName(car)}"></button>`).join('')}</div>
            <span class="total">${number(vehicles.length)}</span>
          </nav>
          <button class="hint" data-action="details">${icon('mouse', 19)}<span>Осмотреть детали</span>${icon('down', 14)}</button>
        </div>
        <div class="steps">
          <button data-action="home">${icon('back', 19)} Общий план</button>
          <button class="step-button up" data-action="up" aria-label="Назад по деталям">${icon('down')}</button>
          <button class="step-button" data-action="down" aria-label="Далее">${icon('down')}</button>
        </div>
        <div class="sr" id="status" role="status"></div>
      </div>
    </div>
    <section id="more" aria-label="Технические данные"><div class="more-title"><div>${logo}</div>
      <button data-action="home">К общему плану ${icon('down', 17)}</button></div><div id="specs"></div></section>
    <dialog aria-labelledby="dialog-title">
      <button data-action="close" aria-label="Закрыть">${icon('close', 24)}</button>
      <div id="dialog-content"></div>
    </dialog>
  `
}

export function list(index: number) {
  return `<div class="eyebrow">ALTOVIA</div>
    <h2>Модели</h2>
    <div class="model-list">${vehicles
      .map(
        (car, i) => `
      <button data-index="${i}" aria-current="${i === index}">
        <span>${number(i + 1)}</span>
        <strong>${carName(car)}</strong>
        <span>${car.year}</span>${icon('arrow', 21)}
      </button>`,
      )
      .join('')}</div>`
}
