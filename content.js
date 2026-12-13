console.log("[Persona Dice] Content Script Loaded!");

// 테스트 버튼 생성
const button = document.createElement("button");

button.id = "persona-dice-test";
button.textContent = "🎲 Persona Dice";

// 버튼 스타일 설정
Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "99999",
    padding: "12px 20px",
    borderRadius: "12px",
    backgroundColor: "#9473D4",
    color: "#FFFFFF",
    border: "none",
    cursor: "pointer"
});

// 클릭 이벤트 등록
button.addEventListener("click", () => {

    const context = TagExtractor.getPlotContext();

    console.log("[Persona Dice] Plot Context");
    console.log("Plot ID:", context.plotId);
    console.log("Tags:", context.tags);

    alert(
        "감지된 해시태그:\n" +
        context.tags.join(", ")
    );
});

// 웹페이지에 버튼 추가
document.body.appendChild(button);