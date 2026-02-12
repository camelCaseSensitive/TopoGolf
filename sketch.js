let hMap = [];  // Height map 
let res = 3;    // Sampling distance of height map
let thresh = 5; // Contour height - elevation change between each contour line
let t = 0;      // Time counter for Perlin noise terrain
let r = 200;    // Topo brush radius
let f = 0.02;   // Friction
let e = 0.6;    // Elasticity (for wall bounces)
let how = false;
let showLeaderBoard = false;
let showWarning = false;
let warnTime = 0;
let level = 0;
let stars = [];
let starsCollected = 0;
let wall = new Audio('wall.mp3')

let shots = 0;
let total = 0;


let menu = {
  home: true,
  show: false,
  title: {
    text: "Topo Golf!",
    textColor: [34, 85, 40]
  },
  score: {
    text: ["1: - -", "2: - -", "3: - -", "4: - -", "5: - -", "6: - -", "7: - -", "8: - -", "9: - -", "Total: - -"],
    textColor: [34, 85, 40]
  },
  play: {
    text: "PLAY!",
    bg: [34, 85, 40],
    textColor: [240, 240, 240]
  },
  button2: "",
  clap: new Audio('clapping.mp3'),
  played: false
}



let ball = {
  x: 350,
  y: 250,
  r: 10,
  vx: 0,
  vy: 0,
  rest: true,
  show: false,
  h: 0,
  xgrad: 0,
  ygrad: 0,
  sound: new Audio('putt.mp3'),
  played: false
}

let hole = {
  x: 550,
  y: 80,
  r: 2.5 * ball.r,
  sound: new Audio('hole1.mp3'),
  played: false
}

let dropZone = {
  x: 480,
  y: 410,
  r: 60,
  dx: -100,
  dy: -100,
}

class Star {
  constructor(x, y){
    this.x = x;
    this.y = y;
    this.hit = false;
    this.t = 0;
    this.sound = new Audio('pop2.mp3');
  }
  draw() {
    if(!this.hit) star(this.x, this.y, 6, 14, 5)
    if(this.hit && this.t < 25){
      for(let i = 0; i < 7; i++){
        push()
        translate(this.x + this.t*cos(i*2*PI/7), this.y + this.t*sin(i*2*PI/7))
        rotate(i*2*PI/30 + PI/2)
        star(0, 0, 6/(this.t+5)*5, 14/(this.t+5)*5, 5);
        pop()
      }
      this.t += 5;
    } 
  }
}

let levels = [ 
  {
    level: "1",
    ballx: 90,
    bally: 410,
    holex: 550,
    holey: 80,
    dropx: 90,
    dropy: 410,
    stars: [new Star(300,240)],
  },
  {
    level: "2",
    ballx: 20,
    bally: 25,
    holex: 550,
    holey: 300,
    dropx: 20,
    dropy: 25,
    stars: [new Star(100,100), new Star(500, 270)],
  },
  {
    level: "3",
    holex: 600,
    holey: 450,
    dropx: 125,
    dropy: 100,
    ballx: 125,
    bally: 100,
    stars: [new Star(150,200), new Star(250, 350), new Star(400, 475)],
  },
  {
    level: "4",
    holex: 400,
    holey: 250,
    dropx: 600,
    dropy: 250,
    ballx: 600,
    bally: 250,
    stars: [new Star(75,250)],
  },
  {
    level: "5",
    holex: 350,
    holey: 250,
    dropx: 650,
    dropy: 50,
    ballx: 650,
    bally: 50,
    stars: [new Star(550,100), new Star(450,120), new Star(300, 200), new Star(350, 350)],
  },
  {
    level: "6",
    holex: 50,
    holey: 50,
    dropx: 85,
    dropy: 90,
    ballx: 85,
    bally: 90,
    stars: [new Star(300,250), new Star(200, 150)],
  },
  {
    level: "7",
    holex: 550,
    holey: 75,
    dropx: 50,
    dropy: 50,
    ballx: 50,
    bally: 50,
    stars: [new Star(600,100), new Star(625,175), new Star(500, 250), new Star(250, 200), new Star(100,100)],
  },
  {
    level: "8",
    holex: 600,
    holey: 100,
    dropx: 600,
    dropy: 450,
    ballx: 600,
    bally: 450,
    stars: [new Star(500,375), new Star(150, 225), new Star(670, 50)],
  },
  {
    level: "9",
    holex: 650,
    holey: 450,
    dropx: 50,
    dropy: 50,
    ballx: 50,
    bally: 50,
    stars: [new Star(250, 275), new Star(550, 200)],
    // stars: [new Star(350, 250)],
  },
]



function setup() {
  let canvas = createCanvas(700, 500);
  for(let i = 0; i < 1 + width/res; i++){
    hMap[i] = [];
    for(let j = 0; j < 1 + height/res; j++){
      hMap[i][j] = thresh - 1;
    }
  }
  canvas.parent('sketch-holder');
  updateLevel();
}

function draw() {
  background(240);
  // background(220, 255, 230)
  if(level >= 6) f  = 0.01;
  
  if(menu.home == false){
    strokeWeight(0.5)
    stroke(0);
    fill(255, 247, 0);
    
    for(let s of levels[level].stars){
      if(dist(ball.x, ball.y, s.x, s.y) < 14 + ball.r && ball.show){
        if(!s.hit){
          starsCollected += 1
          s.sound.play()
        }
        s.hit = true;
      }
      s.draw();
    }

    strokeWeight(1)
    fill(200)
    circle(hole.x, hole.y, hole.r * 2)
    noFill()

    dottedCircle(dropZone.x, dropZone.y, dropZone.r*2)

    // Show elevation at cursor
    if(mouseX < width && mouseY < height && mouseX > 0 && mouseY > 0){
      text(round(hMap[round(mouseX/res)][ round(mouseY/res)])-thresh+1, mouseX, mouseY)
    }
    circle(mouseX, mouseY, 2*r)  // Topo brush

    // Generative terrain
    // for(let i = 0; i < 1 + width/res; i++){
    //   hMap[i] = [];
    //   for(let j = 0; j < 1 + height/res; j++){
    //     hMap[i][j] = i*j/500;
    //   }
    // }
    // t += 1;
    
    // beginShape()
    // Calculate and draw contour lines 
    for(let i = 0; i < 1 + width/res; i++){
      for(let j = 0; j < 1 + height/res; j++){

        // strokeWeight(6);
        // stroke(hMap[i][j]*2.5)
        // point(i*res, j*res);
        // strokeWeight(1)
        // stroke(0);
        // text(round(hMap[i][j]), i*res+7, j*res)

        // Inverse square topo brush
        // if(mouseIsPressed){
        //   if(dist(i*res, j*res, mouseX, mouseY) < r){
        //     if(hMap[i][j] < 100) {
        //       hMap[i][j] += 50/(dist(i*res, j*res, mouseX, mouseY)**2 + 50)}
        //   }
        // }

        // Gaussian topo brush
        if(mouseIsPressed && !menu.show){
          if(dist(i*res, j*res, mouseX, mouseY) < r){
              let a = 1;
              let b = dist(i*res, j*res, mouseX, mouseY);
              let c = r/(3);
              hMap[i][j] += a*exp(-(b**2) / (2 * c**2 )); 
          }

          for(let s of levels[level].stars){
            s.hit = false;
            s.t = 0;
            starsCollected = 0;
          }

          ball.show = false;

        }

        // Meandering Triangles
        if(i < width/res && j < height/res){
          let a = floor(hMap[i][j]/thresh);
          let b = floor(hMap[i+1][j]/thresh);
          let c = floor(hMap[i][j+1]/thresh);
          let d = floor(hMap[i+1][j+1]/thresh);

          let ab = 0;
          let ac = 0;
          let bcx = 0;
          let bcy = 0;
          let bd = 0;
          let cd = 0;
          let height = 0;

          let top = 0;
          let bottom = 0;

          if(a != b){
            let contourValue = thresh * max(a,b);
            height =contourValue;
            let diff = abs(hMap[i][j] - hMap[i+1][j]) ;
            let add = abs(hMap[i][j] - contourValue);
            ab = i * res + res * add / diff;
          }

          if(a != c){
            let contourValue = thresh * max(a,c);
            height =contourValue;

            let diff = abs(hMap[i][j] - hMap[i][j+1]) ;
            let add = abs(hMap[i][j] - contourValue);
            ac = j * res + res * add / diff;
          }

          if(c != d){
            let contourValue = thresh * max(c,d);
            height =contourValue;

            let diff = abs(hMap[i][j+1] - hMap[i+1][j+1]) ;
            let add = abs(hMap[i][j+1] - contourValue);
            cd = i * res + res * add / diff;
          }

          if(b != c){
            let contourValue = thresh * max(b,c);
            height =contourValue;

            let diff = abs(hMap[i+1][j] - hMap[i][j+1]) ;
            let add = abs(hMap[i+1][j] - contourValue);
            bcx = (i+1) * res - res * add / diff;
            bcy = j * res + res * add / diff;
          }

          if(b != d){
            let contourValue = thresh * max(b,d);
            height =contourValue;

            let diff = abs(hMap[i+1][j] - hMap[i+1][j+1]) ;
            let add = abs(hMap[i+1][j] - contourValue);
            bd = j * res + res * add / diff;
          }
          // stroke(144, 238, 144) // Green
          // stroke(510 - height*5, -50 + height*5, 0)
          stroke(4, 175*(1-height%(2*thresh)) + 200*(height%(2*thresh)), 36)
          strokeWeight(1)
          if(height%(5*thresh) == 0){
            strokeWeight(2)
          }


          beginShape()
          if(ab){
            if(ac){
              // line(ab, j*res, i*res, ac);
              vertex(ab, j*res);
              vertex(i*res, ac);
            } else if(bcx || bcy){
              // line(ab, j*res, bcx, bcy);
              vertex(ab, j*res);
              vertex(bcx, bcy);
            }
          }else if(ac){
            if(bcx || bcy){
              // line(i*res, ac, bcx, bcy);
              vertex(i*res, ac);
              vertex(bcx, bcy);
            }
          }

          if(cd){
            if(bd){
              // line(cd, (j+1)*res, (i+1)*res, bd);
              vertex(cd, (j+1)*res);
              vertex((i+1)*res, bd);
            } else if(bcx || bcy){
              // line(cd, (j+1)*res, bcx, bcy);
              vertex(cd, (j+1)*res);
              vertex(bcx, bcy);
            }
          } else if(bd){
            if(bcx || bcy){
              // line((i+1)*res, bd, bcx, bcy);
              vertex((i+1)*res, bd);
              vertex(bcx, bcy);
            }
          }
          endShape()
        }
      }
    }
    // endShape()

    // Update ball velocities based on local 2-D Gradient and friction

    ball.height = hMap[floor(ball.x/res)][floor(ball.y/res)];
    ball.xgrad = ball.height - hMap[floor(ball.x/res)+res][floor(ball.y/res)];
    ball.ygrad = ball.height - hMap[floor(ball.x/res)][floor(ball.y/res)+res];

    // Hole proximity behavior
    if(dist(ball.x, ball.y, hole.x, hole.y) < hole.r + ball.r){
      if(dist(ball.x, ball.y, hole.x, hole.y) < 2 * ball.r){
        ball.vx = abs(ball.vx) > 15 ? ball.vx/(1.5 + ball.vx/1.5) : ball.vx/2;
        ball.vy = abs(ball.vy) > 15 ? ball.vy/(1.5 + ball.vy/1.5) : ball.vy/2;
      }
        ball.xgrad -= (ball.x - hole.x)/5;
        ball.ygrad -= (ball.y - hole.y)/5;
        ball.x -= (ball.x - hole.x)/(ball.r + hole.r);
        ball.y -= (ball.y - hole.y)/(ball.r + hole.r);


        // ball.ygrad -= ball.vy - ((hole.r + ball.r) -(ball.y - hole.y));
      }

    // Ball can only come to rest if it is going slow enough and is on a gentle slope
    if(mag(ball.vx, ball.vy) < 0.9 && mag(ball.xgrad, ball.ygrad) < 0.4) {
      ball.rest = true;
    } else {
      ball.rest = false;

    }

    if(!ball.rest){
      ball.vx += ball.xgrad

      ball.vx -= ball.vx * f;
    // if(ball.vx > f/1000) ball.vx = ball.vx * f;


      ball.vy += ball.ygrad

      ball.vy -= ball.vy * f;

      // Update ball position
      if(abs(ball.vx) > 0.5) ball.x = ball.x + ball.vx;
      if(abs(ball.vy) > 0.5) ball.y = ball.y + ball.vy;

    }


    // Handle wall collisions
    if(ball.x >= width-ball.r){ 
      ball.vx = - ball.vx * e;
      ball.x = width - ball.r - 0.1;
      if(ball.show){
        wall.currentTime = 0;
        wall.play();
      }
    }
    if(ball.x <= ball.r){ 
      ball.vx = - ball.vx * e;
      ball.x = ball.r + 0.1;
      if(ball.show){
        wall.currentTime = 0;
        wall.play();
      }
    }
    if(ball.y >= height-ball.r){
      ball.vy = - ball.vy * e;
      ball.y = height - ball.r - 0.1;
      if(ball.show){
        wall.currentTime = 0;
        wall.play();
      }
    }
    if(ball.y <= ball.r){
      ball.vy = - ball.vy * e;
      ball.y = ball.r + 0.1;
      if(ball.show){
        wall.currentTime = 0;
        wall.play();
      }
    }

    // Draw drop crosshair
    stroke(200,0,0)
    line(dropZone.dx, dropZone.dy - 5, dropZone.dx, dropZone.dy + 5)
    line(dropZone.dx - 5, dropZone.dy, dropZone.dx + 5, dropZone.dy)
    
    

    // Draw the ball - radius changes based on ball's height
    if(ball.show){
      stroke(0)
      fill(240)

      circle(ball.x, ball.y, ball.r * 2 + hMap[floor(ball.x/res)][floor(ball.y/res)]/100)
    }

    if(showWarning && !menu.show){
      warnTime += 1;
      textSize(35)
      fill(200,0,0)
      stroke(0)
      text("Drop ball within the drop circle!", 1.2*height/5, 4*height/9);
      if (warnTime > 20){
        showWarning = false;
        warnTime = false;
      }
      textSize(12)
    }
    
    if(dist(ball.x, ball.y, hole.x, hole.y) < (hole.r-ball.r) && starsCollected == levels[level].stars.length){
      
      if(hole.played == false){
        hole.sound.play();
        hole.played = true;
      }
      if(hole.sound.paused){
        menu.show = true;
        menu.score.text[level] = "1: " + shots;
        menu.score.text[9] = "Total: " + total;
        menu.title.text = "Level "+ (level+1) +" Complete!"
        menu.play.text = level == 8 ? "SUBMIT!" : "NEXT!"
        menu.play.bg = [34, 85, 40];
        if(menu.played == false){
          menu.clap.play();
          menu.played = true;
        }
      }
    } else if(dist(ball.x, ball.y, hole.x, hole.y) < (hole.r-ball.r) && starsCollected < levels[level].stars.length) {
      ball.show = false;
    }
    
  } else {
    // Main Menu / Home Screen / Title Screen
    fill(menu.title.textColor)
    textSize(60)
    text(menu.title.text, 300- menu.title.text.length*10, 175)
    fill(menu.play.bg)
    rect(250 , 250, 175, 50)
    textSize(40)
    fill(240)
    text(menu.play.text, 285, 290)
    textSize(12)
  }
  if(menu.show){
    // Level Screen / End Level Screen / Score Screen
    fill(menu.title.textColor)
    textSize(30)
    text(menu.title.text, 225, 30)
    for(let i = 0; i < menu.score.text.length; i++){
      text(menu.score.text[i], 225, 60 + i*30);
    }
    
    fill(menu.play.bg)
    
    if(level == 8){
      rect(250 , 350, 175, 50)
      textSize(40)
      fill(240)
      text(menu.play.text, 260, 390)
    } else {
      rect(250 , 350, 175, 50)
      textSize(40)
      fill(240)
      text(menu.play.text, 285, 390)
    }
    textSize(12)
  } 
}
  
function mousePressed(){
  if(menu.home == true){
    if(mouseX > 200 && mouseX < 250 + 175 && mouseY > 250 && mouseY < 250 + 50){
      menu.play.bg = [34*2, 85*2, 40*2];
    }
  }
  
  if(menu.show == true){
    if(mouseX > 200 && mouseX < 250 + 175 && mouseY > 250 && mouseY < 250 + 50){
      menu.play.bg = [34*2, 85*2, 40*2];
    }
  }
}

function mouseReleased(){
  if(menu.home == true){
    if(mouseX > 200 && mouseX < 250 + 175 && mouseY > 250 && mouseY < 250 + 50){
      menu.home = false;
    }
  }
  
  if(menu.show == true){
    if(mouseX > 200 && mouseX < 250 + 175 && mouseY > 350 && mouseY < 350 + 50){
      if(level < 8){
        level += 1;
        menu.show = false;
        shots = 0;
        updateLevel()
      } else{
        level = 0;
        total = 0;
        menu.show = false;
        menu.score.text = ["1: - -", "2: - -", "3: - -", "4: - -", "5: - -", "6: - -", "7: - -", "8: - -", "9: - -", "Total: - -"];
        shots = 0;
        starsCollected = 0;
        updateLevel();
        menu.home = true;
        menu.play.text = "PLAY!"
        menu.title.text = "Topo Golf!"
      }
    }
  }
}

function updateLevel(){
  menu.show = false;
  menu.played= false;
  ball.show = false;
  for(let i = 0; i < 1 + width/res; i++){
        hMap[i] = [];
        for(let j = 0; j < 1 + height/res; j++){
          hMap[i][j] = thresh - 1;
        }
      }
  ball.x = levels[level].ballx;
  ball.y = levels[level].bally;
  hole.x = levels[level].holex;
  hole.y = levels[level].holey;
  hole.played = false;
  dropZone.x = levels[level].dropx;
  dropZone.y = levels[level].dropy;
  dropZone.dx = -100;
  dropZone.dy = -100;
  stars = levels[level].stars;
  for(let s of stars){
      s.hit = false;
      s.t = 0;
      starsCollected = 0;
    }
}

// Change size of topo brush when user scolls the mouse wheel
function mouseWheel(event) {
  //move the square according to the vertical scroll amount
  if(menu.show == false){
    r -= event.delta/30
    r = abs(r)
  }
  if(mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height && menu.home == false) return false;
}

function keyPressed() {
  if(keyCode == 32){
    if(dist(mouseX, mouseY, dropZone.x, dropZone.y) <= dropZone.r && menu.show == false){
      shots += 1;
      total += 1;
      if(dist(mouseX, mouseY, dropZone.dx, dropZone.dy) > 5){
        dropZone.dx = mouseX;
        dropZone.dy = mouseY;
      }
      ball.x = dropZone.dx;
      ball.y = dropZone.dy;
      ball.vx = 0;
      ball.vy = 0;
      ball.show = true;
      ball.sound.currentTime = 0;
      ball.sound.play();
      for(let s of levels[level].stars){
        s.hit = false;
        s.t = 0;
        starsCollected = 0;
      }
    }
    else if(menu.show == false) showWarning = true;
  }
}

function star(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

function starburst(x, y){
  star(x, y, 3, 7, 5)
}

function howTo(){
  if(how) document.getElementById("howToPlay").style.display = "none";
  else document.getElementById("howToPlay").style.display = "block";
  how = !how;
}


// document.getElementById("leaderboard").onkeypress = function(e) {
//     /^[a-zA-Z0-9]+$/.test(this.value) // return true or false
// };

function dottedCircle(x, y, r){
  let wrap = ["D", "R", "O", "P", " ","Z", "O" , "N", "E", " "]
  for(let i = 0; i < 30; i++){
    strokeWeight(1);
    stroke('rgba(120, 0, 0, 0.5)')
    // point(x + r/2*cos(i*2*PI/60), y + r*sin(i*2*PI/60)/2);
    push()
    translate(x + r/2*cos(i*2*PI/30), y + r*sin(i*2*PI/30)/2)
    rotate(i*2*PI/30 + PI/2)
    text(wrap[i%10], 0, 0)
    pop()
  }
  strokeWeight(1)
  stroke(0)
}