
const DescriptionExtractor = {

    // 플롯 한 줄 소개 추출
    getSummary() {

        const elements = document.querySelectorAll(
            '[data-sentry-source-file="PlotBasic.tsx"] p'
        );

        const texts = Array.from(elements)
            .map(element => element.innerText.trim())
            .filter(text => text.length > 0);

        return [...new Set(texts)].join("\n");
    },

    // 플롯 전체 소개문 추출
    getDescription() {

        const headings = document.querySelectorAll(
            '[data-sentry-source-file="PlotDetail.tsx"] h3'
        );

        const heading = Array.from(headings).find(
            element => element.textContent.trim() === "소개"
        );

        if (!heading) {
            return "";
        }

        const description = heading.nextElementSibling;

        if (!description || description.tagName !== "P") {
            return "";
        }

        return description.innerText.trim();
    },

    // 캐릭터 상세 설정 추출
    getCharacterAbout() {

        const elements = document.querySelectorAll(
            '[data-sentry-source-file="PlotCharacterAbout.tsx"]'
        );

        const texts = Array.from(elements)
            .map(element => element.innerText.trim())
            .filter(text => text.length > 0);

        // 중복 제거 및 통합
        return [...new Set(texts)].join("\n");
    },

    // 분석 대상 텍스트 통합
    getText() {

        return [
            this.getSummary(),
            this.getDescription(),
            this.getCharacterAbout()
        ].filter(Boolean).join("\n");
    },

    // 세계관 키워드 추출
    extractKeywords() {

        const text = this.getText()
            .normalize("NFKC")
            .replace(/\s+/g, "")
            .toLowerCase();

        const matchedKeywords = new Set();

        // 기존 WorldKeywords 데이터 재활용
        for (const category of Object.values(WorldKeywords)) {

            for (const keywords of Object.values(category)) {

                for (const keyword of keywords) {

                    const normalizedKeyword =
                        WorldResolver.normalizeTag(keyword);

                    if (
                        normalizedKeyword.length > 0 &&
                        text.includes(normalizedKeyword)
                    ) {

                        matchedKeywords.add(normalizedKeyword);
                    }
                }
            }
        }

        return [...matchedKeywords];
    }
};
