# Original Footnote Numbers (한국어 참고용)

[English](README.md)

옵시디언 읽기 모드에서 각주를 자동 순번(1, 2, 3) 대신 원문에 적은 번호(이름) 그대로 표시합니다.

## 주요 기능

- **본문:** `[^7]`은 `[7]`로 표시합니다.
- **하단 목록:** 같은 번호(`7.`)를 사용합니다.
- **이름 각주:** `[^source]`는 `[source]`로 표시합니다.
- **원본 유지:** 노트 파일은 수정하지 않으며, 플러그인을 끄면 기본 번호로 돌아옵니다.

## 설치

- **BRAT:** **BRAT: Add a beta plugin for testing** 명령에서 `Someone11155/original-footnote-numbers`를 입력합니다.
- **수동:** 최신 릴리스의 `main.js`, `manifest.json`을 `<보관함>/.obsidian/plugins/original-footnote-numbers/`에 넣고 플러그인을 켭니다.

## 제한 사항

- 읽기 모드에만 적용합니다.
- 인라인 각주(`^[...]`)는 이름이 없어서 기본 번호를 유지합니다.
- 옵시디언이 렌더한 HTML의 `data-footref` 속성에 의존하므로, 업데이트 후 동작하지 않을 수 있습니다.
- 초기 버전입니다. 문제는 저장소 이슈에 남겨 주세요.

## 라이선스

[MIT](LICENSE)
