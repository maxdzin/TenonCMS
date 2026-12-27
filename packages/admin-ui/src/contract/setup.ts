declare global {
  var __UI_SDK_STRICT__: boolean | undefined;
}

// UI SDK's development warnings fail the test.
globalThis.__UI_SDK_STRICT__ = true;

// Files without a DOM use this setup too.
if (typeof HTMLElement !== "undefined") {
  // happy-dom has no top layer. Opening and closing still happen, only without it.
  HTMLElement.prototype.showPopover ??= () => {};
  HTMLElement.prototype.hidePopover ??= () => {};

  // happy-dom has no form-associated elements. What a form receives is tested in a browser.
  HTMLElement.prototype.attachInternals ??= function (this: HTMLElement) {
    return {
      form: this.closest("form"),
      labels: document.querySelectorAll("label:not(*)"),
      setFormValue() {},
      setValidity() {},
      checkValidity: () => true,
      reportValidity: () => true,
    } as unknown as ElementInternals;
  };

  // happy-dom counts plain tags like `<button>` as not defined. UI SDK then waits for them, which a browser never does.
  const whenDefined = customElements.whenDefined.bind(customElements);
  customElements.whenDefined = (tag) =>
    tag.includes("-") ? whenDefined(tag) : new Promise(() => {});
}

export {};
