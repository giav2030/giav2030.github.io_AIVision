let canvas;
let myVideo;
let description = "Press SPACE to analyze";
const API_KEY = "";
let par;

function preload(){
  myVideo = createCapture(VIDEO);
}

function setup() {
  canvas = createCanvas(windowWidth, 480);
  myVideo.hide();

  par = createP(description);
  par.style('width', '640px');
  par.style('text-align', 'center');
  par.style('font-family', '"Playfair Display", Georgia, serif');
  par.style('font-size', '18px');
  par.position(windowWidth / 4, 490);
}

function draw() {
  image(myVideo, width/4, 0, 640, 480);
  // fill(255);
  // textSize(14);
  // textWrap(WORD);
  // let boxHeight = max(60, textAscent() + textDescent() + 20);
  // // measure how many wrapped lines the text will need
  // let lines = ceil(textWidth(description) / (width - 20));
  // boxHeight = max(60, lines * (textAscent() + textDescent() + 4) + 20);
  // fill(0, 150);
  // rect(0, height - boxHeight, width, boxHeight);
  // fill(255);
  // textAlign(LEFT, TOP);
  // text(description, 10, height - boxHeight + 10, width - 20);
  
}

function keyPressed(){
  if(key === ' '){
    description = "Analyzing..."
    par.html(description);
    //grab current frame as base 64
    let canvasData = canvas.elt;
    let dataURL = canvasData.toDataURL("image/jpeg", 0.8);
    let base64 = dataURL.split(",")[1];
    sendToGemini(base64);
  }
}

async function sendToGemini(base64Image){
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

  const body = {
    contents: [{
      parts: [
        {text: "Describe what you see in this image in one sentence. Be as descriptive as possible. Talk as if you were assisting someone with vision impediment. Prioritize any visible hazard for them to avoid."},
        {inline_data: {mime_type: "image/jpeg", data: base64Image}}
      ]
    }]
  };

  try{
    const res = await fetch(url,{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body)
    });
    const data = await res.json();
    description = data.candidates[0].content.parts[0].text;
    par.html(description);
    speak(description);
  } catch(err){
    description = "Error: " + err.message;
  }
}

function speak(text) {
  speechSynthesis.cancel();
  let utterance = new SpeechSynthesisUtterance(text);
  utterance.onend = function(){
    description = "Press SPACE to analyze";
    par.html(description);
  };
  speechSynthesis.speak(utterance);

}
