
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

    // 카테고리별 키워드 매칭
    matchCategory(tags, category, source = "hashtag") {

        const normalizedTags = new Set(
            tags.map(tag => this.normalizeTag(tag))
        );

        const matches = [];

        for (const [id, keywords] of Object.entries(category)) {

            const matchedTags = [...new Set(
                keywords
                    .map(keyword => this.normalizeTag(keyword))
                    .filter(keyword => normalizedTags.has(keyword))
            )];

            if (matchedTags.length === 0) {
                continue;
            }

            let score = 0;

            for (const keyword of matchedTags) {

                if (source === "description") {

                    score +=
                        WorldKeywordWeights.weakKeywords[keyword]
                        ?? WorldKeywordWeights.defaultWeight;

                } else {

                    score += 1;
                }
            }

            // 콘텐츠 기반 분석에만 최소 점수 적용
            if (
                source === "description" &&
                score < WorldKeywordWeights.minimumScore
            ) {
                continue;
            }

            matches.push({
                id: id,
                score: score,
                matchedTags: matchedTags
            });
        }

        // 일치 점수가 높은 순서로 정렬
        return matches.sort(
            (a, b) => b.score - a.score
        );
    },

    // 전체 세계관 분류
    resolve(tags = [], source = "hashtag") {

        const backgrounds = this.matchCategory(
            tags,
            WorldKeywords.backgrounds,
            source
        );

        const settings = this.matchCategory(
            tags,
            WorldKeywords.settings,
            source
        );

        const themes = this.matchCategory(
            tags,
            WorldKeywords.themes,
            source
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
