let balance = 1000;

async function withdraw(amount) {
  console.log("Checking balance...");

  const currentBalance = balance;

  // Simulate asynchronous operation
  await new Promise(resolve =>
    setTimeout(resolve, 1000)
  );

  if (currentBalance >= amount) {
    balance = currentBalance - amount;
    console.log("Withdrawal successful");
    console.log("New balance:", balance);
  } else {
    console.log("Insufficient balance");
  }
}

withdraw(700);
withdraw(500);