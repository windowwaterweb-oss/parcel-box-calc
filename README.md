# 택배 부피무게·박스 규격 계산기

- 라이브: https://windowwaterweb-oss.github.io/parcel-box-calc/
- 임베드: `?embed=1` (상단 소개·하단 안내를 숨긴 컴팩트 화면)
- 저장소: https://github.com/windowwaterweb-oss/parcel-box-calc

순수 클라이언트 HTML/CSS/JS 한 장. 서버 비용 0원, 입력값은 서버로 전송되지 않습니다.

## 기능
- 입력: 가로(W)·세로(L)·높이(H) cm, 실무게(kg), 수량(개), 국내/해외(특송) 구분
- 세 변 합(W+L+H cm) + 국내 택배 규격 구간 자동 판정 (초소형·소형·중형·대형·특대형·초과/이형 — 일반 참고 구간, 택배사·계약별 상이)
- 부피무게 ÷5000(특송 표준) · ÷6000(항공화물·일부 배대지) 비교 → 적용 과금무게(Chargeable Weight) = max(실무게, 부피무게)
- 완충 여유 토글(+2cm/+4cm, 각 변) → 완충 포함 권장 박스 치수 + 실시간 SVG 박스 미리보기
- 박스 프리셋 8종 + 직접 입력: 우체국 1~5호(22×19×9 · 27×18×15 · 34×25×21 · 41×31×28 · 48×38×34), 소형 잡화 20×15×10, 의류 32×24×8, 신발 34×25×13
- 「택배 규격 메모 복사」 원클릭 + 토스트, 규격 메모 미리보기
- 무료 임베드 위젯 코드 복사 (`?embed=1` iframe + Powered by WindowWaterWeb)
- 경고: 초과·이형화물, 한 변 100cm 초과, 부피무게>실무게, 완충 여유 0cm, 국내/해외 기준 안내
- SEO: WebPage + FAQPage JSON-LD(5문항), 규격 요약표 2종(일반 구간·우체국 1~5호), 실전 팁 5, OG/Twitter, canonical, sitemap.xml·robots.txt
- CTA: gAXtI(1,900원 체크리스트, utm_medium=cta) · bOVSX(14,000원 자동 마진 계산기, utm_medium=cta_pro) · utm_source=parcel_box_calc · utm_campaign=backlog4
- footer 크로스링크: smartseler-tools · print-dpi-calc · yearend-tax-calc

## 파일
- `index.html` — 계산기 본문
- `og.png` — 1200×630 OG 이미지 (`og.html`에서 생성)
- `sitemap.xml` · `robots.txt`
- `scripts/test_parcel.py` — 로컬/라이브 Playwright 검증
