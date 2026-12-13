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
        return {
            plotId: this.getPlotId(),
            tags: this.extractTags()
        };
    }
};