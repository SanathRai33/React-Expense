import React from 'react'

export default function CompleteProfile() {
    return (
        <div className="home-page">
            <header className="home-header">
                <span className="home-welcome">Welcome to Expense Tracker!!!</span>
                <div className="home-incomplete">
                    Your profile is Incomplete.
                    <button
                        className="home-complete-link"
                        onClick={() => (window.location.href = '/profile')}
                    >
                        Complete now
                    </button>
                </div>
            </header>
        </div>
    )
}
