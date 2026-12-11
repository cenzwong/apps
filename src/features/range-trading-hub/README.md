# Range Trading Hub

This React feature retains the pivot, expected-range and position-size formulas, English and Traditional Chinese labels, knowledge and strategy views and expandable formula explanations. The original HTML is retained as a browser-test fixture; its former theme stylesheet URL remains available. The new interface reports incomplete numeric input and rejects negative forecast days instead of displaying invalid results. No persisted app state or runtime network requests are used. The previous CDN-based Tailwind, KaTeX and font assets are replaced with local styles and plain-text formulas.

Tests compare representative pivot results with the original and check expected range, position sizing, language and navigation. They do not validate the trading methods as advice, every numerical edge case, assistive-technology output or physical-device behaviour.
