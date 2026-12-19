const userStorageKey = "users";

class User {
    constructor({ email, firstName, lastName, role, registrationDate, password }) {
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
        this.registrationDate = registrationDate;
        this.password = password;
    }
}

class UserStore {
    constructor() {
        this.users = JSON.parse(localStorage.getItem(userStorageKey) || "[]")
            .map(user => new User(user));
    }

    getAll() {
        return this.users;
    }

    findByEmail(email, excludedUser) {
        const normalizedEmail = email.trim().toUpperCase();
        return this.users.find(user =>
            user !== excludedUser &&
            (user.email || "").trim().toUpperCase() === normalizedEmail
        );
    }

    search(keyword = "", role = "all") {
        const query = keyword.trim().toUpperCase();
        return this.users.filter(user => {
            const matchesQuery =
                (user.firstName || "").toUpperCase().includes(query) ||
                (user.lastName || "").toUpperCase().includes(query) ||
                (user.email || "").toUpperCase().includes(query);
            const userRole = user.role === "Administrator" ? "Admin" :
                user.role === "Customer" ? "User" : user.role;
            return matchesQuery && (role === "all" || userRole === role);
        });
    }

    add(user) {
        const newUser = user instanceof User ? user : new User(user);
        this.users.push(newUser);
        this.save();
        return newUser;
    }

    update(user, changes) {
        if (!this.users.includes(user)) {
            throw new Error("Cannot update a user that is not in the store.");
        }
        Object.assign(user, changes);
        this.save();
    }

    delete(user) {
        const index = this.users.indexOf(user);
        if (index === -1) return false;
        this.users.splice(index, 1);
        this.save();
        return true;
    }

    save() {
        localStorage.setItem(userStorageKey, JSON.stringify(this.users));
    }
}

const userStore = new UserStore();
