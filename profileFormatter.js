
const ProfileFormatter = {

    // 프로필 항목의 표시 이름
    labels: {
        gender: "성별",
        age: "나이",
        hairColor: "머리색",
        hairStyle: "헤어스타일",
        eyeColor: "눈동자 색상",
        bodyType: "체형",
        appearance: "인상",
        personality: "성격",
        trait: "특징",
        job: "직업",
        hobby: "취미",
        clothing: "복장",
        secondaryGender: "제2의 성별",
        role: "역할",
        rank: "등급",
        ability: "특수 능력",
        species: "종족",
        magic: "마법",
        faction: "소속",
        martialSkill: "무공",
        level: "경지",
        background: "배경 설정",
        status: "신분"
    },

    // 세계관 표시 이름
    worldLabels: {
        unknown: "미확인",
        modern: "현대",
        medieval: "중세",
        primitive: "원시시대",
        oriental: "동양풍",
        future: "미래",
        apocalypse: "아포칼립스",
        omegaverse: "오메가버스",
        sentinel: "센티넬·가이드버스",
        fantasy: "판타지",
        hunter: "헌터물",
        martialArts: "무협",
        romanceFantasy: "로맨스 판타지",
        regression: "회귀",
        possession: "빙의",
        reincarnation: "환생",
        nobility: "귀족"
    },

    // 항목 이름 반환
    getLabel(key) {
        return this.labels[key] || key;
    },

    // 세계관 이름 반환
    getWorldLabel(key) {
        return this.worldLabels[key] || key;
    },

    // 개별 데이터 그룹을 문자열 배열로 변환
    formatGroup(data, prefix, selectedFields) {

        const lines = [];

        for (const [key, value] of Object.entries(data)) {

            const fieldId = `${prefix}.${key}`;

            if (!selectedFields.has(fieldId)) {
                continue;
            }

            if (value === null || value === undefined) {
                continue;
            }

            const label = this.getLabel(key);

            const text = key === "age"
                ? `${value}세`
                : value;

            lines.push(`${label}: ${text}`);
        }

        return lines;
    },

    // 전체 프로필을 문자열로 변환
    format(profile, selectedFields) {

        const lines = [];

        lines.push(
            ...this.formatGroup(
                profile.common,
                "common",
                selectedFields
            )
        );

        lines.push(
            ...this.formatGroup(
                profile.background,
                "background",
                selectedFields
            )
        );

        // 특수 세계관
        for (const [id, data] of
            Object.entries(profile.settings)) {

            const group = this.formatGroup(
                data,
                `settings.${id}`,
                selectedFields
            );

            if (group.length > 0) {
                lines.push("");
                lines.push(`[${this.getWorldLabel(id)}]`);
                lines.push(...group);
            }
        }

        // 서사적 소재
        for (const [id, data] of
            Object.entries(profile.themes)) {

            const group = this.formatGroup(
                data,
                `themes.${id}`,
                selectedFields
            );

            if (group.length > 0) {
                lines.push("");
                lines.push(`[${this.getWorldLabel(id)}]`);
                lines.push(...group);
            }
        }

        return lines.join("\n");
    }
};
