import { t } from '../i18n/i18n.ts';

export class VictoryScreen {
  private container: HTMLElement;
  private onPlayAgain: () => void;
  private onMenu: () => void;

  constructor(
    app: HTMLElement,
    onPlayAgain: () => void,
    onMenu: () => void,
  ) {
    this.onPlayAgain = onPlayAgain;
    this.onMenu = onMenu;

    this.container = document.createElement('div');
    this.container.className = 'victory-screen';

    const title = document.createElement('h1');
    title.textContent = t('victoryTitle');

    const desc = document.createElement('p');
    desc.textContent = t('victoryDescription');

    const actions = document.createElement('div');
    actions.className = 'actions';

    const againBtn = document.createElement('button');
    againBtn.className = 'btn btn-primary';
    againBtn.textContent = t('playAgain');
    againBtn.addEventListener('click', () => this.onPlayAgain());

    const menuBtn = document.createElement('button');
    menuBtn.className = 'btn btn-secondary';
    menuBtn.textContent = t('menu');
    menuBtn.addEventListener('click', () => this.onMenu());

    actions.append(againBtn, menuBtn);
    this.container.append(title, desc, actions);
    app.appendChild(this.container);
  }

  destroy(): void {
    this.container.remove();
  }
}
