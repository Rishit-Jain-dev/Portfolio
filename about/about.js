let ageElement = document.querySelector("[data-age]");
const textElements = [...document.querySelectorAll("[data-scroll-text]")];

function getAge(date = new Date()) {
  let age = date.getFullYear() - 2013;
  const birthdayPassed =
    date.getMonth() > 7 ||
    (date.getMonth() === 7 && date.getDate() >= 22);

  if (!birthdayPassed) age -= 1;
  return age;
}

function updateAge() {
  ageElement.textContent = getAge();
}

function scheduleAgeUpdate() {
  const now = new Date();
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );

  window.setTimeout(() => {
    updateAge();
    scheduleAgeUpdate();
  }, nextMidnight.getTime() - now.getTime());
}

function splitTextIntoWords(textElement) {
  const text = textElement.textContent.trim();
  const words = text.split(/\s+/);
  const ageText = ageElement.textContent;
  const containsAge = textElement.contains(ageElement);

  textElement.replaceChildren();
  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = "about-word";

    if (containsAge && word.startsWith(ageText)) {
      span.append(ageElement);
      span.append(document.createTextNode(word.slice(ageText.length)));
    } else {
      span.textContent = word;
    }

    textElement.append(span);

    if (index < words.length - 1) {
      textElement.append(document.createTextNode(" "));
    }
  });
}

function updateWordHighlight() {
  const words = textElements.flatMap((textElement) =>
    [...textElement.querySelectorAll(".about-word")],
  );
  const paragraphTop = textElements[0].getBoundingClientRect().top;
  const scrollStart = window.innerHeight * 0.72;
  const scrollEnd = window.innerHeight * 0.2;
  const progress = Math.max(
    0,
    Math.min(1, (scrollStart - paragraphTop) / (scrollStart - scrollEnd)),
  );
  const wordProgress = progress * words.length;

  words.forEach((word, index) => {
    const amount = Math.max(0, Math.min(1, wordProgress - index));
    const easedAmount = amount * amount * (3 - 2 * amount);
    const red = Math.round(79 + (237 - 79) * easedAmount);
    const green = Math.round(79 + (216 - 79) * easedAmount);
    const blue = Math.round(79 + (216 - 79) * easedAmount);
    word.style.color = `rgb(${red}, ${green}, ${blue})`;
  });
}

updateAge();
textElements.forEach(splitTextIntoWords);
scheduleAgeUpdate();
updateWordHighlight();

let scrollFrame;
window.addEventListener(
  "scroll",
  () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateWordHighlight();
      scrollFrame = undefined;
    });
  },
  { passive: true },
);
window.addEventListener("resize", updateWordHighlight);