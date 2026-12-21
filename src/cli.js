'use strict';

const readline = require('readline');
const { Stopwatch } = require('./stopwatch');

const sw = new Stopwatch();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '> '
});

function printHelp() {
  console.log('Comandos disponibles:');
  console.log('  start   - Inicia el cronómetro desde cero');
  console.log('  pause   - Pausa el cronómetro (conserva el tiempo acumulado)');
  console.log('  resume  - Reanuda el cronómetro desde el tiempo acumulado');
  console.log('  reset   - Reinicia el cronómetro a cero');
  console.log('  show    - Muestra el tiempo transcurrido');
  console.log('  help    - Muestra esta ayuda');
  console.log('  exit    - Sale de la aplicación');
}

function handleCommand(cmd) {
  switch (cmd) {
    case 'start':
      try {
        sw.start();
        console.log('Cronómetro iniciado.');
      } catch (e) {
        console.log('Error: ' + e.message);
      }
      break;
    case 'pause':
      try {
        sw.pause();
        console.log('Cronómetro pausado. Tiempo: ' + sw.show());
      } catch (e) {
        console.log('Error: ' + e.message);
      }
      break;
    case 'resume':
      try {
        sw.resume();
        console.log('Cronómetro reanudado. Tiempo: ' + sw.show());
      } catch (e) {
        console.log('Error: ' + e.message);
      }
      break;
    case 'reset':
      sw.reset();
      console.log('Cronómetro reiniciado a cero.');
      break;
    case 'show':
      console.log('Estado: ' + sw.stateName() + ' | Tiempo: ' + sw.show());
      break;
    case 'help':
      printHelp();
      break;
    case 'exit':
      console.log('¡Hasta luego!');
      rl.close();
      process.exit(0);
      break;
    default:
      console.log('Comando no reconocido. Escribe "help" para ver los comandos disponibles.');
  }
}

console.log('Cronómetro - Node.js');
printHelp();
rl.prompt();

rl.on('line', (line) => {
  const cmd = line.trim().toLowerCase();
  handleCommand(cmd);
  rl.prompt();
}).on('close', () => {
  process.exit(0);
});
