# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness 세션 리뷰 뷰용 순수 인메모리 Host 측 `ForgeLens` 필터 4종입니다. 위험한 SQL 마이그레이션, 시크릿 유출, IaC 위험, 공개 API 삭제를 자동으로 강조합니다.**

> 호환성: DSH `>=0.4.0-rc.1 <0.5.0-0` (`@deepseek-ai/dsh-experimental-forge-bundle` 필요) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 런타임 의존성 없음

## 빠른 시작

프로필에 `@deepseek-ai/dsh-experimental-forge-bundle`이 활성화되어 있는지 확인한 뒤 설치합니다:

```bash
dsh plugin --profile web add dsh-review-lenses
```

DeepSeek Harness 세션 리뷰 뷰에서 `sql-migration`, `secret-leak`, `iac-risk`, `api-breaking` 렌즈를 선택해 변경 사항을 필터링하세요.

## 핵심 기능

- **`sql-migration`**: 파괴적 DDL, `TRUNCATE`, `WHERE` 없는 `DELETE`, 비동시 인덱스 생성을 강조합니다.
- **`secret-leak`**: 추가된 줄의 AWS/GitHub/OpenAI/Slack 토큰 패턴 및 `api_key` 리터럴을 표시합니다.
- **`iac-risk`**: `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, 공개 ACL, `force_destroy`를 탐지합니다.
- **`api-breaking`**: 변경 전후를 비교해 삭제된 export 심볼 이름을 강조합니다.
- **제로 비용 인메모리 필터링**: 디스크 I/O, 네트워크, 모델 호출 없이 1-based 행 범위를 반환합니다.

## 명령어 및 도구

별도 Agent 도구나 커스텀 UI 없이 DSH 기본 세션 리뷰 뷰에 4개 렌즈가 표시됩니다:

| 렌즈 ID | 범위 | 탐지 대상 |
| --- | --- | --- |
| `sql-migration` | 변경 후 | 파괴적 DDL, `TRUNCATE`, 조건 없는 `DELETE`, 비동시 인덱스 |
| `secret-leak` | 추가된 줄 | AWS/GitHub/OpenAI/Slack 토큰 및 `api_key` |
| `iac-risk` | 변경 후 | 특권 컨테이너, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, 공개 ACL |
| `api-breaking` | 이전 vs 이후 | 삭제된 export 심볼 이름 |

## 설정

추가 설정 키가 필요 없으며 `cordis.patch.yml`(Cordis ID: `perrylink-review-lenses`)을 통해 `ctx.forgePanel` 준비 시 자동 등록됩니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계 및 제한 사항

- 참고용 필터이며 커밋을 차단하거나 파일을 수정하지 않습니다.
- 세션 연동 리뷰 뷰에서만 동작하며 독립 Code Review 페이지에서는 표시되지 않습니다.
- 경량 정규식 및 심볼 이름 휴리스틱 기반이므로 전문 보안 스캐너를 대체하지 않습니다.

## 개발 및 라이선스

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
