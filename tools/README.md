# 빌드와 검사

브라우저는 `dist/` · `style.css` · `style-ext.css` · `src/*.gen.css` 를 읽어요. `src/` · `css/` 를 고쳤으면 다시 만들어요.

~~~powershell
cd tools; npm ci; cd ..
node tools/build-css.cjs
node tools/build-bundle.mjs
~~~

맞게 만들어졌는지는 두 명령에 `--check` 를 붙여 확인해요. 시험은 `node tools/tests/<이름>.mjs .` 로 하나씩 돌려요(테마와 QR 기능 시험만 남겼어요).
