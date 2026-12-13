
const WorldResolver = {

    // 키워드 비교를 위한 형식 통일
    normalizeTag(tag) {

        return tag
            .normalize("NFKC")
            .trim()
            .replace(/^#/, "")
            .replace(/\s+/g, "")
            .toLowerCase();
    },

    // 특정 분류 그룹에서 일치하는 세계관 탐색
    matchCategory(tags, category) {

        const normalizedTags = new Set(
            tags.map(tag => this.normalizeTag(tag))
        );

        const matches = [];

        for (const [id, keywords] of Object.entries(category)) {

            const matchedTags = keywords.filter(keyword =>
                normalizedTags.has(
                    this.normalizeTag(keyword)
                )
            );

            if (matchedTags.length > 0) {

                matches.push({
                    id: id,
                    score: matchedTags.length,
                    matchedTags: matchedTags
                });
            }
        }

        // 일치하는 키워드가 많은 순서로 정렬
        return matches.sort(
            (a, b) => b.score - a.score
        );
    },

    // 전체 세계관 분류
    resolve(tags = []) {

        const backgrounds = this.matchCategory(
            tags,
            WorldKeywords.backgrounds
        );

        const settings = this.matchCategory(
            tags,
            WorldKeywords.settings
        );

        const themes = this.matchCategory(
            tags,
            WorldKeywords.themes
        );

        const hasConflict = backgrounds.length > 1;

        return {

            // 충돌 시 자동 결정하지 않음
            background: backgrounds.length === 1
                ? backgrounds[0].id
                : "unknown",

            // 특수 세계관은 중복 허용
            settings: settings.map(item => item.id),

            themes: themes.map(item => item.id),

            // 배경 충돌 여부
            hasConflict: hasConflict,

            // 수동 선택을 위한 후보 목록
            backgroundCandidates: backgrounds,

            // 분석 근거 확인용
            details: {
                backgrounds: backgrounds,
                settings: settings,
                themes: themes
            }
        };
    }
};
