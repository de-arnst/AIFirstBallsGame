import { getLocale, onLocaleChange, setLocale, t } from '../i18n/i18n.ts';
import type { Locale } from '../i18n/i18n.ts';
import { saveImage, loadImageElement, deleteImage } from '../storage/ImageStore.ts';

export class StartScreen {
  private container: HTMLElement;
  private previewImg: HTMLImageElement | null = null;
  private previewAltEl: HTMLImageElement | null = null;
  private playBtn: HTMLButtonElement;
  private deleteBtn: HTMLButtonElement;
  private descEl: HTMLParagraphElement;
  private placeholderEl: HTMLDivElement;
  private uploadLabel: HTMLLabelElement;
  private langRuBtn: HTMLButtonElement;
  private langEnBtn: HTMLButtonElement;
  private unsubscribeLocale: (() => void) | null = null;
  private onStart: (image: HTMLImageElement) => void;

  constructor(app: HTMLElement, onStart: (image: HTMLImageElement) => void) {
    this.onStart = onStart;
    this.container = document.createElement('div');
    this.container.className = 'start-screen';

    const langSwitch = document.createElement('div');
    langSwitch.className = 'lang-switch';

    this.langRuBtn = document.createElement('button');
    this.langRuBtn.type = 'button';
    this.langRuBtn.className = 'lang-btn';
    this.langRuBtn.textContent = 'RUS';
    this.langRuBtn.addEventListener('click', () => this.selectLocale('ru'));

    this.langEnBtn = document.createElement('button');
    this.langEnBtn.type = 'button';
    this.langEnBtn.className = 'lang-btn';
    this.langEnBtn.textContent = 'ENG';
    this.langEnBtn.addEventListener('click', () => this.selectLocale('en'));

    langSwitch.append(this.langRuBtn, this.langEnBtn);

    const title = document.createElement('h1');
    title.textContent = 'AIFirstBallsGame';

    this.descEl = document.createElement('p');

    const previewWrap = document.createElement('div');
    previewWrap.className = 'preview-wrap';
    this.placeholderEl = document.createElement('div');
    this.placeholderEl.className = 'preview-placeholder';
    previewWrap.appendChild(this.placeholderEl);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.className = 'file-input';
    fileInput.id = 'image-upload';

    const actions = document.createElement('div');
    actions.className = 'actions';

    this.uploadLabel = document.createElement('label');
    this.uploadLabel.className = 'btn btn-secondary';
    this.uploadLabel.htmlFor = 'image-upload';

    this.playBtn = document.createElement('button');
    this.playBtn.className = 'btn btn-primary';
    this.playBtn.disabled = true;

    this.deleteBtn = document.createElement('button');
    this.deleteBtn.className = 'btn btn-danger';
    this.deleteBtn.disabled = true;

    actions.append(this.uploadLabel, this.playBtn, this.deleteBtn);

    this.container.append(langSwitch, title, this.descEl, previewWrap, fileInput, actions);
    app.appendChild(this.container);

    this.unsubscribeLocale = onLocaleChange(() => this.applyTexts());
    this.applyTexts();

    fileInput.addEventListener('change', () => this.handleFileSelect(fileInput, previewWrap, this.placeholderEl));
    this.playBtn.addEventListener('click', () => {
      if (this.previewImg) this.onStart(this.previewImg);
    });
    this.deleteBtn.addEventListener('click', () => this.handleDelete(previewWrap, this.placeholderEl));

    void this.loadSaved(previewWrap, this.placeholderEl);
  }

  destroy(): void {
    this.unsubscribeLocale?.();
    this.container.remove();
  }

  private selectLocale(locale: Locale): void {
    setLocale(locale);
  }

  private applyTexts(): void {
    this.descEl.textContent = t('startDescription');
    this.placeholderEl.textContent = t('previewPlaceholder');
    this.uploadLabel.textContent = t('uploadImage');
    this.playBtn.textContent = t('play');
    this.deleteBtn.textContent = t('delete');
    if (this.previewAltEl) this.previewAltEl.alt = t('previewAlt');
    this.langRuBtn.classList.toggle('active', getLocale() === 'ru');
    this.langEnBtn.classList.toggle('active', getLocale() === 'en');
  }

  private async loadSaved(previewWrap: HTMLElement, placeholder: HTMLElement): Promise<void> {
    try {
      const img = await loadImageElement();
      if (img) this.setPreview(img, previewWrap, placeholder);
    } catch {
      /* no saved image */
    }
  }

  private async handleFileSelect(
    input: HTMLInputElement,
    previewWrap: HTMLElement,
    placeholder: HTMLElement,
  ): Promise<void> {
    const file = input.files?.[0];
    if (!file) return;

    try {
      await saveImage(file);
      const img = await loadImageElement();
      if (img) this.setPreview(img, previewWrap, placeholder);
    } catch (err) {
      console.error(err);
      alert(t('saveImageError'));
    }
    input.value = '';
  }

  private async handleDelete(previewWrap: HTMLElement, placeholder: HTMLElement): Promise<void> {
    await deleteImage();
    this.previewImg = null;
    previewWrap.innerHTML = '';
    previewWrap.appendChild(placeholder);
    placeholder.style.display = '';
    this.playBtn.disabled = true;
    this.deleteBtn.disabled = true;
  }

  private setPreview(
    img: HTMLImageElement,
    previewWrap: HTMLElement,
    placeholder: HTMLElement,
  ): void {
    this.previewImg = img;
    previewWrap.innerHTML = '';
    placeholder.style.display = 'none';
    previewWrap.appendChild(placeholder);

    const display = document.createElement('img');
    display.alt = t('previewAlt');
    this.previewAltEl = display;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      display.src = canvas.toDataURL();
    } else {
      display.src = img.src;
    }
    previewWrap.appendChild(display);

    this.playBtn.disabled = false;
    this.deleteBtn.disabled = false;
  }
}
