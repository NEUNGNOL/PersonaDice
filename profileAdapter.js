
const ProfileAdapter = {

    // 제타 프로필 설명란 최대 글자 수
    maxLength: 1000,

    // 제타 프로필 설명 입력란 탐색
    findDescriptionInput() {

        // 새 대화 프로필 작성 화면인지 확인
        const headings = Array.from(
            document.querySelectorAll("h1, h2, h3, header, span, p, div")
        );

        const isProfilePage = headings.some(element =>
            element.childElementCount === 0 &&
            element.textContent.trim() === "새 대화 프로필"
        );

        if (!isProfilePage) {
            return null;
        }

        // Persona Dice 자체 입력란 제외
        const candidates = Array.from(
            document.querySelectorAll("textarea")
        ).filter(element =>

            !element.closest("#persona-dice-panel") &&
            element.getClientRects().length > 0 &&
            !element.disabled &&
            !element.readOnly
        );

        // 최대 길이 속성이 명시된 입력란 우선 탐색
        const target = candidates.filter(element =>
            element.maxLength === this.maxLength
        );

        if (target.length === 1) {
            return target[0];
        }

        // 후보가 하나일 때만 사용
        return candidates.length === 1
            ? candidates[0]
            : null;
    },

    // Native Setter를 이용한 값 변경
    setNativeValue(element, value) {

        const nativeSetter =
            Object.getOwnPropertyDescriptor(
                HTMLTextAreaElement.prototype,
                "value"
            ).set;

        nativeSetter.call(element, value);

        element.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );
    },

    // 생성된 프로필을 제타에 적용
    applyProfile(text) {

        if (typeof text !== "string" || !text.trim()) {

            return {
                success: false,
                message: "먼저 프로필을 생성해 주세요."
            };
        }

        const target = this.findDescriptionInput();

        if (!target) {

            return {
                success: false,
                message: "새 대화 프로필의 설명 입력란을 찾을 수 없습니다."
            };
        }

        const limit = target.maxLength >= 0
            ? Math.min(target.maxLength, this.maxLength)
            : this.maxLength;

        if (text.length > limit) {

            return {
                success: false,
                message: `프로필은 ${limit}자를 초과할 수 없습니다.`
            };
        }

        // 기존 작성 내용이 있을 경우 확인
        if (target.value.trim() && target.value !== text) {

            const confirmed = window.confirm(
                "기존 프로필 설명을 덮어쓰시겠습니까?"
            );

            if (!confirmed) {

                return {
                    success: false,
                    message: "프로필 적용이 취소되었습니다."
                };
            }
        }

        try {

            this.setNativeValue(target, text);

            return {
                success: true,
                message: "제타 프로필에 적용했습니다. 내용을 확인해 주세요."
            };

        } catch (error) {

            console.error("[Persona Dice]", error);

            return {
                success: false,
                message: "프로필 적용 중 오류가 발생했습니다."
            };
        }
    }
};
