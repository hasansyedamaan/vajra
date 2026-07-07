"""
Generates a synthetic scam detection dataset and trains a TF-IDF + Logistic
Regression model for real-time transcript classification.
Saves the trained pipeline as 'model.joblib' alongside a keyword map.
"""

import random
import string
import os

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
import joblib

from loguru import logger

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODEL_DIR, exist_ok=True)

SEED = 42
random.seed(SEED)
np.random.seed(SEED)

SCAM_TYPES = [
    "Digital Arrest Scam",
    "CBI Impersonation",
    "Customs Seizure Fraud",
    "KYC Update Scam",
    "Loan Approval Fraud",
    "Lottery Scam",
    "Courier Seizure Scam",
    "Insurance Refund Scam",
    "Job Offer Fraud",
    "Emergency Scam",
]

SCAM_KEYWORDS_MAP = {
    "Digital Arrest Scam": ["arrest", "cbi", "police", "digital arrest", "warrant", "jail", "supreme court", "high court"],
    "CBI Impersonation": ["cbi", "investigation", "case registered", "enforcement directorate", "ed officer"],
    "Customs Seizure Fraud": ["customs", "parcel", "seized", "smuggling", "narcotics", "illegal courier"],
    "KYC Update Scam": ["kyc", "link expires", "update pan", "bank account frozen", "verify aadhaar"],
    "Loan Approval Fraud": ["loan approved", "processing fee", "sanction letter", "disbursement"],
    "Lottery Scam": ["congratulations", "won", "lottery", "prize", "lucky draw", "processing fee"],
    "Courier Seizure Scam": ["courier", "dhl", "fedex", "seized package", "customs clearance"],
    "Insurance Refund Scam": ["insurance", "refund", "settlement", "claim amount", "processing charges"],
    "Job Offer Fraud": ["job offer", "registration fee", "appointment letter", "joining bonus"],
    "Emergency Scam": ["accident", "hospital", "emergency", "need money", "relative"],
}

# ---------------------------------------------------------------------------
# Template-based data generation
# ---------------------------------------------------------------------------

SCAM_TEMPLATES = [
    # Digital Arrest / CBI
    "This is {officer} from {agency}. Your {id_doc} has been used in illegal activities. You will be arrested immediately unless you pay {amount}. Do not tell anyone. Transfer to {upi}.",
    "I am {officer} from {agency} cyber crime. A case has been registered against you under IPC 420. Pay {amount} as penalty or face arrest. This is confidential.",
    "Hello, this is {agency}. Your Aadhaar is linked to money laundering. We have a warrant for your arrest. Pay {amount} now to avoid legal action. Do not inform family.",
    "Sir, this is from {agency}. A digital arrest warrant has been issued. You need to pay {amount} immediately for pre-arrest bail. Keep the payment confidential.",
    # Customs
    "Hello, this is Customs Department. A parcel in your name containing illegal items has been seized. You need to pay {amount} as clearance fee or face legal action.",
    "Your international courier has been stopped at Mumbai customs. It contains {item}. You must pay {amount} to clear customs. Failure will result in police case.",
    "Customs clearance required for your package. Pay {amount} immediately to avoid seizure and legal prosecution under the Customs Act.",
    # KYC
    "Your bank account will be frozen in 2 hours because your KYC is not updated. Click the link sent to your phone and enter your details. This is urgent.",
    "Dear customer, your Aadhaar-seeding with bank is incomplete. Your account will be deactivated. Update KYC now: {link}",
    "Your SBI account KYC is pending. Last day today. Your account will be blocked. Click here to update - {link}",
    # Loan
    "Your loan of {loan_amount} has been approved. Pay {amount} as processing fee to release the amount. This is fully refundable.",
    "Congratulations! Your loan application has been approved by RBI. Pay {amount} as insurance fee to get instant disbursement.",
    "Loan sanctioned. Please pay {amount} processing charges. Money will be credited within 30 minutes after payment.",
    # Lottery / Prize
    "Congratulations! You have won {prize_amount} in our monthly lucky draw. Pay {amount} as processing fee to claim your prize.",
    "You have won a brand new {vehicle} worth {prize_amount}! Pay {amount} for registration and delivery charges.",
    # Courier
    "Your FedEx shipment from Dubai has been seized by customs. Pay {amount} for customs clearance and release.",
    "A courier containing {item} has been intercepted. You need to pay {amount} as penalty to avoid police complaint.",
    # Insurance refund
    "Your insurance claim of {claim_amount} has been approved. Pay {amount} as processing fee to receive your settlement amount.",
    # Emergency
    "Mom/Dad, I lost my phone. This is my friend's number. I need {amount} urgently for hospital. Send via {upi}. I'll explain later.",
    "This is {name} from your office. I had an accident. Need {amount} urgently for hospital. Please send to {upi}.",
]

LEGIT_TEMPLATES = [
    "Your payment of {amount} has been processed successfully. Transaction ID: {txn}. Thank you for using our service.",
    "Dear customer, your monthly salary of {amount} has been credited to your account. Available balance: {bal}.",
    "Your OTP for transaction is {otp}. Do not share this with anyone. Valid for 5 minutes.",
    "Thank you for your application. We have received your documents and will process them within 5 working days.",
    "Your electricity bill of {amount} has been paid successfully. Receipt: {txn}.",
    "Dear user, your credit card statement for this month is available. Please check your registered email.",
    "Reminder: Your life insurance premium of {amount} is due on {date}. Please ensure sufficient balance.",
    "Your complaint #{ticket} has been registered. We will resolve it within 48 hours.",
    "Meeting tomorrow at 10 AM in conference room B. Please confirm your availability.",
    "Your order #{order} has been shipped. Expected delivery by {date}. Track: {link}",
    "Dear {name}, this is a reminder for your doctor's appointment on {date} at {time}.",
    "Your internet recharge of {amount} is successful. Valid till {date}. Enjoy unlimited data.",
    "Your mutual fund investment of {amount} has been confirmed. NAV: {nav} units.",
    "Dear customer, your EMI of {amount} has been charged successfully. Outstanding: {bal}.",
    "Your Aadhaar update request has been received. Reference number: {ref}.",
    "Thank you for shopping with us! Your order will be delivered by {date}.",
    "Your bus ticket from {city1} to {city2} is confirmed. Boarding at {time}.",
    "Rental agreement renewal reminder. Please visit the office to sign the updated agreement.",
    "Your income tax refund of {amount} has been processed. It will be credited within 5 days.",
    "Team outing on Saturday. Please bring your family. Venue: {place}.",
    "Dear alumni, the annual meet is scheduled for {date}. Please RSVP by {date2}.",
    "Your library books are due for return on {date}. Late fee applies after due date.",
    "The society maintenance bill of {amount} for the month is due. Pay before {date}.",
    "Your annual report for FY {year} is now available on the portal.",
    "Congratulations on your promotion! Your new salary will be effective from {date}.",
]

OFFICERS = ["Inspector Sharma", "DSP Verma", "ACP Singh", "SP Patel", "SI Yadav", "Officer Deshmukh", "Captain Kumar"]
AGENCIES = ["CBI Cyber Crime", "Enforcement Directorate", "Economic Offences Wing", "RBI", "Cyber Crime Cell", "NCB", "Narcotics Bureau"]
ID_DOCS = ["Aadhaar", "PAN card", "bank account", "credit card", "demat account", "voter ID"]
UPIS = ["paytm@ybl", "gpay@upi", "phonepe@pay", "bank@upi", "amazonpay@apl"]
ITEMS = ["illegal drugs", "fake currency", "smuggled gold", "unlicensed weapons", "banned cosmetics", "counterfeit goods"]
VEHICLES = ["Mercedes Benz", "BMW", "iPhone 15", "MacBook Pro", "Scooty", "Samsung TV"]
NAMES = ["Rajesh", "Priya", "Amit", "Sneha", "Vikram", "Ananya", "Rahul", "Pooja", "Manish", "Neha", "Sunil", "Kavita"]
CITIES = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow"]


def rand_amount() -> int:
    return random.randint(5000, 500000)


def rand_loan() -> int:
    return random.randint(200000, 5000000)


def rand_prize() -> int:
    return random.randint(100000, 50000000)


def rand_claim() -> int:
    return random.randint(50000, 2000000)


def rand_bal() -> int:
    return random.randint(10000, 2000000)


def rand_nav() -> float:
    return round(random.uniform(10, 200), 2)


def rand_otp() -> str:
    return str(random.randint(100000, 999999))


def rand_txn() -> str:
    return ''.join(random.choices(string.digits, k=12))


def rand_ticket() -> str:
    return ''.join(random.choices(string.digits, k=8))


def rand_order() -> str:
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))


def rand_ref() -> str:
    return ''.join(random.choices(string.digits, k=14))


def generate_scam() -> tuple[str, str]:
    """
    Return (text, scam_type)
    """
    template = random.choice(SCAM_TEMPLATES)
    text = template.format(
        officer=random.choice(OFFICERS),
        agency=random.choice(AGENCIES),
        id_doc=random.choice(ID_DOCS),
        amount=f"Rs {rand_amount():,}",
        upi=random.choice(UPIS),
        link="http://bit.ly/" + ''.join(random.choices(string.ascii_lowercase, k=8)),
        loan_amount=f"Rs {rand_loan():,}",
        prize_amount=f"Rs {rand_prize():,}",
        vehicle=random.choice(VEHICLES),
        item=random.choice(ITEMS),
        claim_amount=f"Rs {rand_claim():,}",
        name=random.choice(NAMES),
    )
    # Determine scam type by keyword matching
    detected_type = "Digital Arrest Scam"
    for stype, keywords in SCAM_KEYWORDS_MAP.items():
        if any(kw in text.lower() for kw in keywords):
            detected_type = stype
            break
    return text, detected_type


def generate_legit() -> str:
    template = random.choice(LEGIT_TEMPLATES)
    d1 = random.randint(1, 28)
    d2 = random.randint(1, 28)
    year = random.randint(2023, 2026)
    return template.format(
        amount=f"Rs {rand_amount():,}",
        bal=f"Rs {rand_bal():,}",
        otp=rand_otp(),
        txn=rand_txn(),
        ticket=rand_ticket(),
        order=rand_order(),
        ref=rand_ref(),
        date=f"{d1:02d}/{random.randint(1,12):02d}/{year}",
        date2=f"{d2:02d}/{random.randint(1,12):02d}/{year}",
        time=f"{random.randint(8,18)}:{random.choice(['00', '30', '15', '45'])}",
        nav=rand_nav(),
        link="https://amazon.in/track/" + ''.join(random.choices(string.ascii_lowercase, k=8)),
        name=random.choice(NAMES),
        city1=random.choice(CITIES),
        city2=random.choice(CITIES),
        place=random.choice(CITIES),
        year=year,
    )


def generate_dataset(n_samples: int = 5000, scam_ratio: float = 0.5) -> tuple[list[str], list[int], list[str]]:
    """
    Returns (texts, labels (1=scam, 0=legit), scam_types)
    """
    texts: list[str] = []
    labels: list[int] = []
    scam_types: list[str] = []

    n_scam = int(n_samples * scam_ratio)
    n_legit = n_samples - n_scam

    for _ in range(n_scam):
        t, st = generate_scam()
        texts.append(t)
        labels.append(1)
        scam_types.append(st)

    for _ in range(n_legit):
        texts.append(generate_legit())
        labels.append(0)
        scam_types.append("")

    combined = list(zip(texts, labels, scam_types))
    random.shuffle(combined)
    texts, labels, scam_types = zip(*combined) if combined else ([], [], [])

    return list(texts), list(labels), list(scam_types)


def train_and_save(force: bool = False):
    model_path = os.path.join(MODEL_DIR, "model.joblib")
    map_path = os.path.join(MODEL_DIR, "keyword_map.joblib")

    if os.path.exists(model_path) and not force:
        logger.info("Model already exists. Skipping training. Use force=True to retrain.")
        return

    logger.info("Generating synthetic dataset (5000 samples)...")
    texts, labels, scam_types = generate_dataset(5000, scam_ratio=0.5)

    X_train, X_test, st_train, st_test, y_train, y_test = train_test_split(
        texts, scam_types, labels, test_size=0.2, random_state=SEED, stratify=labels
    )

    logger.info(f"Training set: {len(X_train)} samples | Test set: {len(X_test)} samples")

    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            max_features=15000,
            ngram_range=(1, 3),
            sublinear_tf=True,
            min_df=2,
            stop_words="english",
        )),
        ("clf", LogisticRegression(
            C=1.0,
            max_iter=1000,
            class_weight="balanced",
            random_state=SEED,
            solver="lbfgs",
            n_jobs=-1,
        )),
    ])

    logger.info("Training model...")
    pipeline.fit(X_train, y_train)

    accuracy = pipeline.score(X_test, y_test)
    logger.success(f"Test accuracy: {accuracy:.3f}")

    feature_names = pipeline.named_steps["tfidf"].get_feature_names_out()
    coefficients = pipeline.named_steps["clf"].coef_[0]

    top_scam_idx = np.argsort(coefficients)[-100:][::-1]
    scam_keywords_ml = [feature_names[i] for i in top_scam_idx if coefficients[i] > 0]

    keyword_map = {
        "scam_keywords_ml": scam_keywords_ml,
        "scam_types_map": SCAM_KEYWORDS_MAP,
    }

    joblib.dump(pipeline, model_path)
    joblib.dump(keyword_map, map_path)

    logger.success(f"Model saved to {model_path}")
    logger.success(f"Keyword map saved to {map_path}")
    logger.info(f"Top scam indicators: {scam_keywords_ml[:20]}")


if __name__ == "__main__":
    train_and_save(force=True)
