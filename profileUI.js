
const ProfileUI = {

    panel: null,

    // UI 요소 생성 도우미
    createElement(tag, className = "", text = "") {

        const element = document.createElement(tag);

        element.className = className;
        element.textContent = text;

        return element;
    },

    // 선택 상자 생성
    createSelect(options) {

        const select = this.createElement(
            "select", "pd-select"
        );

        for (const [value, label] of options) {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = label;

            select.appendChild(option);
        }

        return select;
    },

    // 체크박스 생성
    createCheckbox(container, id, label, checked = true) {

        const wrapper = this.createElement(
            "label", "pd-checkbox"
        );

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.value = id;
        checkbox.checked = checked;

        wrapper.append(
            checkbox,
            document.createTextNode(label)
        );

        container.appendChild(wrapper);

        return checkbox;
    },


    // 세계관 수동 선택 그룹 생성
    createWorldGroup(container, title, data, selectedIds, onChange) {

        const group = this.createElement(
            "section", "pd-field-group"
        );

        const heading = this.createElement(
            "h3", "pd-section-title", title
        );

        const grid = this.createElement(
            "div", "pd-checkbox-grid"
        );

        for (const id of Object.keys(data)) {

            const checkbox = this.createCheckbox(
                grid,
                id,
                ProfileFormatter.getWorldLabel(id),
                selectedIds.includes(id)
            );

            checkbox.addEventListener("change", () => {

                const selected = Array.from(
                    grid.querySelectorAll(
                        'input[type="checkbox"]:checked'
                    )
                ).map(item => item.value);

                onChange(selected);
            });
        }

        group.append(heading, grid);
        container.appendChild(group);
    },

    // 항목 그룹 생성
    createFieldGroup(container, title, prefix, keys) {

        const group = this.createElement(
            "section", "pd-field-group"
        );

        const heading = this.createElement(
            "h3", "pd-section-title", title
        );

        const grid = this.createElement(
            "div", "pd-checkbox-grid"
        );

        for (const key of keys) {

            this.createCheckbox(
                grid,
                `${prefix}.${key}`,
                ProfileFormatter.getLabel(key)
            );
        }

        group.append(heading, grid);
        container.appendChild(group);
    },

    // 세계관별 생성 항목 구성
    renderFields(container, world) {

        // 기존 체크 상태 저장
        const previousStates = new Map(
            Array.from(
                container.querySelectorAll(
                    'input[type="checkbox"]'
                )
            ).map(checkbox => [
                checkbox.value,
                checkbox.checked
            ])
        );

        container.replaceChildren();

        // 공통 데이터
        const commonKeys = Object.keys(CommonData)
            .filter(key => key !== "age");

        this.createFieldGroup(
            container,
            "공통 프로필",
            "common",
            commonKeys
        );

        // 시대적 배경
        const background = BackgroundData[world.background]
            || BackgroundData.unknown;

        this.createFieldGroup(
            container,
            "시대적 배경",
            "background",
            Object.keys(background)
        );

        // 특수 세계관
        for (const id of world.settings) {

            const data = SettingData[id];

            if (!data) {
                continue;
            }

            // 센티넬 능력은 역할에 따라 생성되므로
            // UI에서는 ability로 통합
            const keys = id === "sentinel"
                ? ["role", "rank", "ability"]
                : Object.keys(data);

            this.createFieldGroup(
                container,
                ProfileFormatter.getWorldLabel(id),
                `settings.${id}`,
                keys
            );
        }

        // 서사적 소재
        for (const id of world.themes) {

            const data = ThemeData[id];

            if (!data) {
                continue;
            }

            this.createFieldGroup(
                container,
                ProfileFormatter.getWorldLabel(id),
                `themes.${id}`,
                Object.keys(data)
            );
        }

        // 기존 생성 항목의 체크 상태 복원
        container.querySelectorAll(
            'input[type="checkbox"]'
        ).forEach(checkbox => {

            if (previousStates.has(checkbox.value)) {

                checkbox.checked =
                    previousStates.get(checkbox.value);
            }
        });
    },

    // UI 열기
    open(context, world) {

        this.close();

        // 기존 분석 결과를 직접 변경하지 않음
        const activeWorld = {
            ...world,
            settings: [...world.settings],
            themes: [...world.themes]
        };

        const panel = this.createElement(
            "div", "pd-panel"
        );

        panel.id = "persona-dice-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Persona Dice");

        this.panel = panel;

        // 헤더
        const header = this.createElement(
            "div", "pd-header"
        );

        const title = this.createElement(
            "h2", "pd-title", "🎲 Persona Dice"
        );

        const closeButton = this.createElement(
            "button", "pd-close", "×"
        );

        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "닫기");

        closeButton.addEventListener("click", () => {
            this.close();
        });

        header.append(title, closeButton);

        // 콘텐츠 영역
        const body = this.createElement(
            "div", "pd-body"
        );

        // 감지된 해시태그
        const contextBox = this.createElement(
            "div", "pd-context"
        );

        contextBox.appendChild(
            this.createElement(
                "h3",
                "pd-section-title",
                context.source === "description"
                    ? "콘텐츠 기반 감지 키워드"
                    : context.source === "hashtag"
                        ? "감지된 플롯 해시태그"
                        : "세계관 정보 없음"
            )
        );

        const tags = this.createElement(
            "div", "pd-tags"
        );

        const displayTags = context.resolvedTags;

        for (const tag of displayTags) {

            tags.appendChild(
                this.createElement(
                    "span",
                    "pd-tag",

                    context.source === "hashtag"
                        ? `#${tag}`
                        : tag
                )
            );
        }

        if (displayTags.length === 0) {
            tags.textContent = "감지된 세계관 키워드 없음";
        }

        contextBox.appendChild(tags);

        if (context.source === "none") {

            contextBox.appendChild(
                this.createElement(
                    "p",
                    "pd-caption",
                    "세계관을 자동으로 감지하지 못했습니다. " +
                    "원하는 세계관을 직접 선택해 주세요."
                )
            );
        }

        if (context.source === "description") {

            contextBox.appendChild(
                this.createElement(
                    "p",
                    "pd-caption",
                    "해시태그가 없어 플롯 소개 및 캐릭터 설정을 기반으로 세계관을 추론했습니다."
                )
            );
        }

        const detectedWorlds = [
            activeWorld.background,
            ...activeWorld.settings,
            ...activeWorld.themes
        ].map(id =>
            ProfileFormatter.getWorldLabel(id)
        );

        contextBox.appendChild(
            this.createElement(
                "p",
                "pd-caption",
                `감지된 세계관: ${detectedWorlds.join(" · ")}`
            )
        );

        if (world.hasConflict) {

            contextBox.appendChild(
                this.createElement(
                    "p",
                    "pd-caption",
                    "복수의 시대적 배경이 감지되었습니다. 직접 선택해 주세요."
                )
            );
        }

        // 기본 설정
        const basic = this.createElement(
            "div", "pd-basic"
        );

        const backgroundSelect = this.createSelect(
            Object.keys(BackgroundData).map(id => [
                id,
                ProfileFormatter.getWorldLabel(id)
            ])
        );

        backgroundSelect.value = activeWorld.background;

        const genderSelect = this.createSelect([
            ["여성", "여성"],
            ["남성", "남성"],
            ["기타", "기타"]
        ]);

        const ageMode = this.createSelect([
            ["random", "전체 랜덤"],
            ["range", "연령대 지정"],
            ["fixed", "직접 지정"]
        ]);

        const ageRange = this.createSelect([
            ["20", "20대"],
            ["30", "30대"],
            ["40", "40대"],
            ["50", "50대"],
            ["60", "60~65세"]
        ]);

        const ageInput = this.createElement(
            "input", "pd-input"
        );

        ageInput.type = "number";
        ageInput.min = CommonData.age.min;
        ageInput.max = CommonData.age.max;
        ageInput.step = "1";
        ageInput.value = "25";
        ageInput.required = true;

        ageRange.hidden = true;
        ageInput.hidden = true;

        ageMode.addEventListener("change", () => {

            ageRange.hidden = ageMode.value !== "range";
            ageInput.hidden = ageMode.value !== "fixed";
        });

        basic.append(
            this.createElement(
                "h3", "pd-section-title", "기본 설정"
            ),

            this.createElement(
                "label", "pd-label", "시대적 배경"
            ),
            backgroundSelect,

            this.createElement(
                "label", "pd-label", "성별"
            ),
            genderSelect,

            this.createElement(
                "label", "pd-label", "나이"
            ),
            ageMode,

            ageRange,
            ageInput,

            this.createElement(
                "p",
                "pd-caption",
                "20~65세의 성인 프로필을 생성합니다."
            )
        );

        // 생성 항목
        const fields = this.createElement(
            "div", "pd-fields"
        );

        const toggleButton = this.createElement(
            "button", "pd-secondary", "전체 해제 / 선택"
        );

        toggleButton.type = "button";

        toggleButton.addEventListener("click", () => {

            const checkboxes = Array.from(
                fields.querySelectorAll(
                    'input[type="checkbox"]'
                )
            );

            const allChecked = checkboxes.every(
                checkbox => checkbox.checked
            );

            checkboxes.forEach(checkbox => {
                checkbox.checked = !allChecked;
            });
        });

        this.renderFields(fields, activeWorld);

        // 결과 입력란
        const result = this.createElement(
            "textarea", "pd-result"
        );

        result.placeholder = "생성된 프로필이 표시됩니다.";
        result.rows = 8;

        const status = this.createElement(
            "p", "pd-status"
        );

        status.setAttribute("role", "status");


        // 세계관 변경 시 생성 항목 갱신
        const refreshWorld = () => {

            this.renderFields(fields, activeWorld);

            result.value = "";
            updateCounter();

            status.textContent =
                "세계관 설정이 변경되었습니다. 다시 생성해 주세요.";
        };

        // 시대적 배경 변경
        backgroundSelect.addEventListener("change", () => {

            activeWorld.background = backgroundSelect.value;

            refreshWorld();
        });

        // 세계관 수동 선택 영역
        const worldOptions = this.createElement(
            "div", "pd-world-options"
        );

        // 특수 세계관 선택
        this.createWorldGroup(
            worldOptions,
            "특수 세계관",
            SettingData,
            activeWorld.settings,

            selectedIds => {

                activeWorld.settings = selectedIds;

                refreshWorld();
            }
        );

        // 서사적 소재 선택
        this.createWorldGroup(
            worldOptions,
            "서사적 소재",
            ThemeData,
            activeWorld.themes,

            selectedIds => {

                activeWorld.themes = selectedIds;

                refreshWorld();
            }
        );

        // 랜덤 생성 버튼
        const generateButton = this.createElement(
            "button",
            "pd-primary",
            "🎲 랜덤 프로필 생성"
        );

        generateButton.type = "button";

        generateButton.addEventListener("click", () => {

            try {

                const ageOptions = {
                    mode: ageMode.value
                };

                if (ageMode.value === "fixed") {

                    if (!ageInput.reportValidity()) {
                        return;
                    }

                    ageOptions.value = Number(ageInput.value);
                }

                if (ageMode.value === "range") {

                    ageOptions.min = Number(ageRange.value);

                    ageOptions.max = Math.min(
                        ageOptions.min + 9,
                        CommonData.age.max
                    );
                }

                // 체크된 항목 저장
                const selectedFields = new Set([
                    "common.gender",
                    "common.age"
                ]);

                fields.querySelectorAll(
                    'input[type="checkbox"]:checked'
                ).forEach(checkbox => {

                    selectedFields.add(checkbox.value);
                });

                // 센티넬 등급과 능력의 맥락 유지를 위해
                // 필요한 경우 역할도 포함
                if (
                    selectedFields.has("settings.sentinel.rank") ||
                    selectedFields.has("settings.sentinel.ability")
                ) {
                    selectedFields.add("settings.sentinel.role");
                }

                // 기존 생성 시스템 사용
                const profile = ProfileGenerator.generate(
                    activeWorld,
                    genderSelect.value,
                    ageOptions
                );

                // 문자열 변환
                result.value = ProfileFormatter.format(
                    profile,
                    selectedFields
                );

                updateCounter();

                status.textContent = "프로필 생성 완료!";

                generateButton.textContent =
                    "🎲 다시 생성하기";

            } catch (error) {

                status.textContent = error.message;

                console.error("[Persona Dice]", error);
            }
        });

        // 글자 수 카운터
        const counter = this.createElement(
            "p", "pd-counter", "0 / 1000"
        );

        const updateCounter = () => {

            const length = result.value.length;

            counter.textContent = `${length} / 1000`;

            counter.classList.toggle(
                "pd-over-limit",
                length > 1000
            );
        };

        // 사용자가 직접 수정할 경우
        result.addEventListener("input", updateCounter);

        // 복사 버튼
        const copyButton = this.createElement(
            "button", "pd-secondary", "프로필 복사"
        );

        copyButton.type = "button";

        copyButton.addEventListener("click", async () => {

            if (!result.value.trim()) {

                status.textContent =
                    "먼저 프로필을 생성해 주세요.";

                return;
            }

            try {

                await navigator.clipboard.writeText(
                    result.value
                );

                status.textContent = "클립보드에 복사되었습니다.";

            } catch (error) {

                result.focus();
                result.select();

                status.textContent =
                    "자동 복사 실패. Ctrl+C를 눌러 복사해 주세요.";
            }
        });

        // 제타 프로필 적용 버튼
        const applyButton = this.createElement(
            "button",
            "pd-primary",
            "제타 프로필에 적용"
        );

        applyButton.type = "button";

        applyButton.addEventListener("click", () => {

            const response = ProfileAdapter.applyProfile(
                result.value
            );

            status.textContent = response.message;
        });

        body.append(
            contextBox,
            basic,
            worldOptions, // 신규 추가
            toggleButton,
            fields,
            generateButton,

            this.createElement(
                "h3", "pd-section-title", "생성된 프로필"
            ),

            result,
            counter,
            applyButton,
            copyButton,
            status
        );

        panel.append(header, body);

        document.body.appendChild(panel);
    },

    // UI 닫기
    close() {

        if (this.panel) {

            this.panel.remove();

            this.panel = null;
        }
    }
};
