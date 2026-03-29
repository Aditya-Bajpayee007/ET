# Example CLI for user signup and login (for testing purposes)
from user_auth import signup_user, login_user
from token_utils import generate_token

def prompt_signup():
    print("--- User Signup ---")
    user_data = {}
    user_data['username'] = input("Username: ")
    user_data['password'] = input("Password: ")
    user_data['name'] = input("Full Name: ")
    user_data['state'] = input("State: ")
    user_data['city'] = input("City: ")
    user_data['phone'] = input("Phone (optional): ")
    user_data['email'] = input("Email (optional): ")
    user_data['landarea'] = input("Land Area (optional): ")
    user_data['income'] = input("Income (optional): ")
    if signup_user(user_data):
        print("✅ Signup successful!")
    else:
        print("❌ Username already exists. Try a different one.")

def prompt_login():
    print("--- User Login ---")
    username = input("Username: ")
    password = input("Password: ")
    user = login_user(username, password)
    if user:
        print(f"✅ Login successful! Welcome, {user['name']} from {user['city']}, {user['state']}.")
        print(f"User details: {user}")
        # Generate JWT token and show how to send as cookie
        token = generate_token(username)
        print(f"[DEBUG] Set-Cookie: kisanmirta_token={token}; HttpOnly; Path=/; Max-Age=86400")
        print("(In a real backend, this token would be sent as a cookie to the frontend.)")
    else:
        print("❌ Invalid username or password.")

def main():
    while True:
        print("\n1. Signup\n2. Login\n3. Exit")
        choice = input("Choose an option: ")
        if choice == '1':
            prompt_signup()
        elif choice == '2':
            prompt_login()
        elif choice == '3':
            break
        else:
            print("Invalid choice.")

if __name__ == "__main__":
    main()
