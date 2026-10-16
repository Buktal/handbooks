/* harness-agent 课程共享测验组件（assets/quiz.js）
   用法：页面里放 <div class="quiz" data-quiz="quizId"></div>
        并提供 <script type="application/json" id="quizId">…</script>
   JSON 结构：{ "title": "自测", "questions": [
     { "q": "题干", "options": ["A","B","C","D"], "answer": 0, "explain": "解析" } ] }
   交互：点选项立即判分（首答锁定），全部答完显示得分与重做按钮。
   样式见 assets/components.css 的 .quiz-* 规则。 */
(function () {
  "use strict";

  function render() {
    document.querySelectorAll(".quiz[data-quiz]").forEach(function (mount) {
      var src = document.getElementById(mount.dataset.quiz);
      if (!src) return;
      var data;
      try { data = JSON.parse(src.textContent); } catch (e) { return; }
      build(mount, data);
    });
  }

  function build(mount, data) {
    mount.innerHTML = "";
    var state = { answered: 0, correct: 0 };

    var head = document.createElement("p");
    head.className = "quiz-title";
    head.textContent = (data.title || "自测") + "（先凭记忆作答，再核对解析）";
    mount.appendChild(head);

    var score = document.createElement("p");
    score.className = "quiz-score";
    mount.appendChild(score);

    var letters = ["A", "B", "C", "D", "E", "F"];
    data.questions.forEach(function (item, qi) {
      var card = document.createElement("details");
      card.className = "quiz-q";
      var sum = document.createElement("summary");
      sum.textContent = "Q" + (qi + 1) + "．" + item.q;
      card.appendChild(sum);

      var body = document.createElement("div");
      card.appendChild(body);

      item.options.forEach(function (opt, oi) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-opt";
        btn.textContent = letters[oi] + "．" + opt;
        btn.addEventListener("click", function () {
          if (card.dataset.done) return;
          card.dataset.done = "1";
          card.open = true;
          state.answered += 1;
          var right = oi === item.answer;
          if (right) state.correct += 1;
          body.querySelectorAll("button").forEach(function (b, bi) {
            b.disabled = true;
            if (bi === item.answer) b.classList.add("right");
            else if (bi === oi) b.classList.add("wrong");
          });
          var fb = document.createElement("p");
          fb.className = "quiz-fb " + (right ? "ok" : "no");
          fb.textContent = (right ? "✅ 答对了。" : "❌ 正确答案是 " + letters[item.answer] + "。") + item.explain;
          body.appendChild(fb);
          updateScore();
        });
        body.appendChild(btn);
      });
      mount.appendChild(card);
    });

    function updateScore() {
      score.textContent = state.answered < data.questions.length
        ? "已答 " + state.answered + "/" + data.questions.length
        : "得分：" + state.correct + "/" + data.questions.length +
          (state.correct === data.questions.length ? "，全对 🎉" : "，答错的题建议明天再做一遍（间隔重测）");
      if (state.answered === data.questions.length) {
        var retry = document.createElement("button");
        retry.type = "button";
        retry.className = "button button-quiet";
        retry.textContent = "重做一遍";
        retry.addEventListener("click", function () { build(mount, data); });
        score.appendChild(document.createTextNode("　"));
        score.appendChild(retry);
      }
    }
    updateScore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
