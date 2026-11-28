// Attendance transport. FAKE for the demo: timers stand in for Bluetooth.
// Seam for real BLE later: keep these two signatures, swap the bodies (e.g. react-native-ble-plx:
// faculty advertises a session token, student phones scan for it and the faculty phone hears them back).
export const ROLL = ['Aaron Fernandes', 'Ananya Rao', 'Aditi Prabhu', 'Arjun Naik', 'Bhavesh Gaonkar', 'Clara Dias', 'Aditya Kamat', 'Diya Naik', 'Ethan Pereira', 'Fatima Shaikh',
  'Dev Kamat', 'Gaurav Naik', 'Hannah Lobo', 'Ishaan Desai', 'Jasmine Rodrigues', 'Karan Sawant', 'Kunal Parab', 'Lavanya Kamat', 'Meera Shet', 'Neil Fernandes',
  'Nikita Gawas', 'Om Patil', 'Riya D\'Souza', 'Rohan Naik', 'Sana Shaikh', 'Sana Khan', 'Shreya Prabhu', 'Siddharth Rao', 'Tanvi Kamat', 'Tanya Dias',
  'Uday Gaonkar', 'Varun Pai', 'Vedika Naik', 'Vivek Desai', 'Yash Kamat', 'Zara Pereira', 'Aarav Shet', 'Tejas Gawas', 'Bianca Lobo', 'Chirag Parab',
  'Darshan Naik', 'Elena Dias', 'Farhan Shaikh', 'Gauri Sawant', 'Harsh Kamat', 'Isha Prabhu', 'Jay Desai', 'Kavya Rao', 'Leon Fernandes', 'Mira Pai',
  'Nathan Rodrigues', 'Ojas Naik', 'Pooja Gawas', 'Rahul Shet', 'Sneha Kamat', 'Tushar Parab', 'Uma Desai', 'Vansh Naik', 'Wendy Dias', 'Yuvraj Sawant'];
export const ABSENT = [4, 11, 38]; // Arjun Naik, Dev Kamat, Tejas Gawas

// Faculty: calls onHeard(rollNo) for each phone heard. Returns stop().
export function scanRoll(onHeard) {
  const order = ROLL.map((_, i) => i + 1).filter(r => !ABSENT.includes(r)).sort(() => Math.random() - 0.5);
  let i = 0;
  const id = setInterval(() => { if (i < order.length) onHeard(order[i++]); else clearInterval(id); }, 70);
  return () => clearInterval(id);
}

// Student: calls onMarked({ time }) once the teacher's phone hears this one. Returns stop().
export function listen(onMarked) {
  const id = setTimeout(() => onMarked({ time: '9:02 am' }), 2200);
  return () => clearTimeout(id);
}
