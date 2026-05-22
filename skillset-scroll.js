gsap.registerPlugin(ScrollTrigger);

const words = [
  "Adobe Illustrator",
  "Premiere Pro",
  "Photoshop",
  "Blender",
  "Touchdesigner",
  "Audacity"
];

const changingWord = document.getElementById("changing-word");
const skillSection = document.querySelector(".skill-section");
const skillWrapper = document.querySelector(".skill-wrapper");

if (skillWrapper && skillSection && changingWord) {

  // .skill-wrapper is the tall scroll spacer (trigger).
  // .skill-section is the element that gets pinned inside it.
  ScrollTrigger.create({
    trigger: ".skill-wrapper",
    start: "top top",
    end: "bottom bottom",   
    pin: ".skill-section",  
    pinSpacing: false,     
    anticipatePin: 1,
    scrub: 1,
    onUpdate: (self) => {
      updateWord(self.progress);
    }
  });

  function updateWord(progress) {
    const index = Math.min(
      words.length - 1,
      Math.floor(progress * words.length)
    );

    const currentWord = words[index];

    if (changingWord.textContent !== currentWord) {
      changingWord.style.opacity = "0";
      changingWord.style.transform = "translateY(10px)";

      setTimeout(() => {
        changingWord.textContent = currentWord;
        changingWord.style.opacity = "1";
        changingWord.style.transform = "translateY(0)";
      }, 150);
    }
  }
}