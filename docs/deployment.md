# 배포 상세 (Docker + nginx)

README의 [🐳 Docker 배포](../README.md#-docker-배포) 장을 자세히 설명합니다.

## 1. 파일 구성

| 파일                                 | 역할                                                        |
| ------------------------------------ | ----------------------------------------------------------- |
| `Dockerfile`                         | 2단계 빌드 (Node로 빌드 → nginx에 결과물만 담기)            |
| `.dockerignore`                      | 이미지에 넣지 않을 파일 (`node_modules`, `.env.*.local` 등) |
| `docker-compose.yml`                 | nova-api 네트워크에 붙여 실행                               |
| `docker/nginx/default.conf.template` | nginx 설정 템플릿 (`${변수}`를 시작할 때 바꿈)              |
| `docker/nginx/security-headers.conf` | 보안 응답 헤더                                              |
| `docker/40-nova-runtime-env.sh`      | 시작할 때 `VITE_*` 값으로 `env.js` 생성                     |
| `public/env.js`                      | 개발 서버용 빈 `env.js`                                     |

## 2. 컨테이너가 시작하는 순서

nginx 공식 이미지는 `/docker-entrypoint.d/`의 스크립트를 이름 순서대로 실행한 뒤 nginx를 켭니다.

| 순서 | 스크립트                      | 하는 일                                              |
| ---- | ----------------------------- | ---------------------------------------------------- |
| 1    | `15-local-resolvers.envsh`    | 컨테이너 DNS 주소를 `NGINX_LOCAL_RESOLVERS`에 넣음   |
| 2    | `20-envsubst-on-templates.sh` | 템플릿의 `${변수}`를 바꿔 `default.conf` 생성        |
| 3    | `40-nova-runtime-env.sh`      | `VITE_*` 환경 변수로 `env.js` 생성 (nova-web이 추가) |
| 4    | `nginx`                       | 서버 시작 (8080)                                     |

## 3. 실행 방법

### 3-1. docker compose (권장)

```bash
docker compose up -d --build
```

- 값은 `.env.docker.local`에 적습니다. 파일이 없어도 실행됩니다.
- nova-api를 먼저 띄워야 합니다. (`nova-network`가 있어야 함)

### 3-2. docker run (직접)

```bash
docker build -t nova-web .
```

```bash
docker run -d --name nova-web --network nova-network -p 3000:8080 -e VITE_NOVA_SECRET=백엔드에서_받은_값 nova-web
```

### 3-3. 게이트웨이가 다른 곳에 있을 때

```bash
docker run -d -p 3000:8080 -e NOVA_API_UPSTREAM=https://api.example.com nova-web
```

- 주소에 경로를 붙이지 않습니다. (`/api/...` 경로는 그대로 넘어감)
- 브라우저가 API를 직접 다른 주소로 부르게 하려면 `VITE_API_BASE_URL`을 쓰지만, 이때는 게이트웨이 CORS 설정이 필요합니다.

## 4. 운영 배포 시 확인할 것

| 항목         | 내용                                                                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTPS        | 이 이미지는 HTTP(8080)만 엽니다. 앞단 로드밸런서·Ingress에서 HTTPS를 처리합니다                                                                                               |
| 이미지 버전  | `nova-web:latest` 대신 `nova-web:1.2.0`처럼 버전 태그를 붙여 배포합니다                                                                                                       |
| 기반 이미지  | 보안 패치를 받으려면 주기적으로 다시 빌드합니다 (`docker build --pull`)                                                                                                       |
| 읽기 전용 FS | 쿠버네티스에서 `readOnlyRootFilesystem`을 쓰면 `env.js`를 쓸 수 없습니다. 이 경우 `/usr/share/nginx/html/env.js`, `/etc/nginx/conf.d`, `/tmp`에 쓰기 가능한 볼륨이 필요합니다 |
| CSP          | Content-Security-Policy는 화면마다 필요한 출처가 달라서 넣지 않았습니다. 필요하면 `security-headers.conf`에 추가합니다                                                        |
| PWA          | `sw.js`·`manifest.webmanifest`는 nginx에서 캐시 금지(`no-cache`)로 둡니다. CDN을 앞에 두면 이 두 파일도 캐시하지 않게 설정해야 새 버전 알림이 옵니다                          |

## 5. 문제 해결

| 증상                             | 원인                                 | 해결                                                               |
| -------------------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| `network nova-network not found` | nova-api가 안 떠 있음                | nova-api를 먼저 `docker compose up`                                |
| `/api` 요청이 502                | 게이트웨이가 꺼져 있거나 이름이 다름 | `docker ps`로 `nova-gateway-server` 확인, `NOVA_API_UPSTREAM` 확인 |
| 403 `COMMON-403-00`              | `VITE_NOVA_SECRET` 없음              | `.env.docker.local` 확인 후 `docker compose up -d`                 |
| 값을 바꿨는데 화면에 반영 안 됨  | 컨테이너를 다시 만들지 않음          | `docker compose up -d` (재생성), 브라우저 새로고침                 |
| 시작 로그 확인                   |                                      | `docker compose logs nova-web` (`VITE_* 값 N개`가 보이면 정상)     |

## 6. 동작 확인 (이 저장소에서 검증한 항목)

| 항목                              | 결과                                           |
| --------------------------------- | ---------------------------------------------- |
| 실행 사용자                       | `nginx` (root 아님)                            |
| `/healthz`                        | `ok`, HEALTHCHECK `healthy`                    |
| `/error` 새로고침                 | 200, `index.html`                              |
| `/assets/*.js`                    | 1년 캐시, gzip                                 |
| 없는 `/assets/*`                  | 404 (index.html로 대신하지 않음)               |
| `/env.js`                         | `no-store`, 실행 값 반영, 탭 제목 반영         |
| `/api/**`                         | 게이트웨이로 전달, `X-Forwarded-For` 추가      |
| 게이트웨이가 nginx보다 늦게 뜰 때 | 처음엔 502, 게이트웨이가 뜨면 재시작 없이 정상 |
