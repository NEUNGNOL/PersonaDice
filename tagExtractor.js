const TagExtractor = {

    // 현재 플롯 ID 추출
    getPlotId() {
        const match = location.pathname.match(
            /\/plots\/([^/]+)/
        );

        return match ? match[1] : null;
    },

    // 해시태그 정규화
    normalizeTag(tag) {
        return tag
            .trim()
            .replace(/^#/, "")
            .toLowerCase();
    },

    // 현재 플롯의 해시태그 추출
    extractTags() {
        const elements = document.querySelectorAll(
            'a[href*="source=PLOT_PROFILE"]'
        );

        const tags = Array.from(elements)
            .map(element => element.textContent.trim())
            .filter(text => text.startsWith("#"))
            .map(text => this.normalizeTag(text))
            .filter(tag => tag.length > 0);

        // 중복 제거
        return [...new Set(tags)];
    },

    // 플롯 정보 반환
    getPlotContext() {

        const plotId = this.getPlotId();

        // 기존 해시태그 추출
        const tags = plotId
            ? this.extractTags()
            : [];

        // 해시태그가 없을 경우 소개문 분석
        const keywords = tags.length === 0 && plotId
            ? DescriptionExtractor.extractKeywords()
            : [];

        // 데이터 출처 구분
        let source = "none";

        if (tags.length > 0) {
            source = "hashtag";
        }
        else if (keywords.length > 0) {
            source = "description";
        }

        return {
            plotId: plotId,
            tags: tags,
            keywords: keywords,

            // 실제 세계관 분석에 사용되는 데이터
            resolvedTags: tags.length > 0
                ? tags
                : keywords,

            source: source
        };
    }
};