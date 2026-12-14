
const PlotContextStore = {

    storageKey: "persona-dice-context-v1",

    // 저장 데이터 불러오기
    load() {

        try {

            const raw = sessionStorage.getItem(
                this.storageKey
            );

            return raw ? JSON.parse(raw) : {
                latest: null,
                rooms: {}
            };

        } catch (error) {

            console.warn("[Persona Dice] Context load failed", error);

            return {
                latest: null,
                rooms: {}
            };
        }
    },

    // 저장 데이터 기록
    save(data) {

        try {

            sessionStorage.setItem(
                this.storageKey,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.warn("[Persona Dice] Context save failed", error);

            return false;
        }
    },

    // 최근 플롯 분석 정보 저장
    savePlot(context, world) {

        if (!context?.plotId) {
            return;
        }

        const data = this.load();

        data.latest = {
            plotId: context.plotId,
            context: context,
            world: world,
            savedAt: Date.now()
        };

        this.save(data);
    },

    // 최근 플롯 정보 반환
    getLatest() {

        const latest = this.load().latest;

        // 30분 이상 지난 정보는 사용하지 않음
        const maxAge = 30 * 60 * 1000;

        if (
            !latest ||
            Date.now() - latest.savedAt > maxAge
        ) {
            return null;
        }

        return latest;
    },

    // 현재 대화방 ID 추출
    getRoomId(path = location.pathname) {

        const match = path.match(
            /\/rooms\/([^/]+)/
        );

        return match ? match[1] : null;
    },

    // 플롯 정보와 대화방 연결
    bindRoom(roomId, plotData) {

        if (!roomId || !plotData?.plotId) {
            return;
        }

        const data = this.load();

        data.rooms[roomId] = {
            ...plotData,
            boundAt: Date.now()
        };

        // 최대 20개의 대화방 정보 유지
        const roomIds = Object.keys(data.rooms)
            .sort((a, b) =>
                data.rooms[b].boundAt -
                data.rooms[a].boundAt
            );

        for (const id of roomIds.slice(20)) {
            delete data.rooms[id];
        }

        this.save(data);
    },

    // 대화방에 연결된 정보 반환
    getRoom(roomId) {

        return this.load().rooms[roomId] || null;
    }
};
