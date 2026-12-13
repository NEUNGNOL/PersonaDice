
const ProfileGenerator = {

    // 배열에서 무작위 요소 반환
    randomPick(pool) {

        if (!Array.isArray(pool) || pool.length === 0) {
            return null;
        }

        const index = Math.floor(
            Math.random() * pool.length
        );

        return pool[index];
    },

    // 최소값과 최대값을 포함하는 정수 생성
    randomInt(min, max) {

        return Math.floor(
            Math.random() * (max - min + 1)
        ) + min;
    },

    // 사용자 설정에 따른 나이 생성
    generateAge(options = {}) {

        const {
            mode = "random",
            value = 25,
            min = CommonData.age.min,
            max = CommonData.age.max
        } = options;

        // 직접 지정
        if (mode === "fixed") {

            if (!Number.isInteger(value) ||
                value < CommonData.age.min ||
                value > CommonData.age.max) {

                throw new Error("유효하지 않은 나이입니다.");
            }

            return value;
        }

        // 연령대 지정
        if (mode === "range") {

            if (!Number.isInteger(min) ||
                !Number.isInteger(max) ||
                min < CommonData.age.min ||
                max > CommonData.age.max ||
                min > max) {

                throw new Error("유효하지 않은 연령 범위입니다.");
            }

            return this.randomInt(min, max);
        }

        // 전체 랜덤
        return this.randomInt(
            CommonData.age.min,
            CommonData.age.max
        );
    },

    // 공통 프로필 생성
    generateCommon(gender, ageOptions = {}) {

            return {
                gender: gender,

                age: this.generateAge(ageOptions),

                hairColor: this.randomPick(CommonData.hairColor),
                hairStyle: this.randomPick(CommonData.hairStyle),
                eyeColor: this.randomPick(CommonData.eyeColor),
                bodyType: this.randomPick(CommonData.bodyType),
                appearance: this.randomPick(CommonData.appearance),
                personality: this.randomPick(CommonData.personality),
                trait: this.randomPick(CommonData.trait)
            };
        },

        // 시대적 배경 데이터 생성
        generateBackground(backgroundId) {

            const data = BackgroundData[backgroundId]
                || BackgroundData.unknown;

            const result = {};

            for (const [key, pool] of Object.entries(data)) {
                result[key] = this.randomPick(pool);
            }

            return result;
        },

        // 특수 세계관 데이터 생성
        generateSetting(settingId) {

            const data = SettingData[settingId];

            if (!data) {
                return {};
            }

            // 센티넬·가이드 조건부 생성
            if (settingId === "sentinel") {

                const role = this.randomPick(data.role);

                const result = {
                    role: role
                };

                if (role === "일반인") {
                    return result;
                }

                result.rank = this.randomPick(data.rank);

                result.ability = this.randomPick(
                    role === "센티넬"
                        ? data.sentinelAbility
                        : data.guideAbility
                );

                return result;
            }

            const result = {};

            for (const [key, pool] of Object.entries(data)) {
                result[key] = this.randomPick(pool);
            }

            return result;
        },

        // 서사적 소재 생성
        generateTheme(themeId) {

            const data = ThemeData[themeId];

            if (!data) {
                return {};
            }

            const result = {};

            for (const [key, pool] of Object.entries(data)) {
                result[key] = this.randomPick(pool);
            }

            return result;
        },

        // 전체 프로필 생성
        generate(world, gender, ageOptions = {})
        {
            const profile = {

                common: this.generateCommon(gender, ageOptions),
                background: this.generateBackground(
                    world.background
                ),

                settings: {},

                themes: {}
            };

            for (const settingId of world.settings) {

                profile.settings[settingId] =
                    this.generateSetting(settingId);
            }

            for (const themeId of world.themes) {

                profile.themes[themeId] =
                    this.generateTheme(themeId);
            }

            return profile;
        }
    };
