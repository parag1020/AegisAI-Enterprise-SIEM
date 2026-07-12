# Contributing to AegisAI Enterprise SIEM

Thank you for your interest in contributing to AegisAI Enterprise SIEM.

## Ways to Contribute

- Report bugs and issues
- Suggest new features or workflows
- Improve documentation
- Submit fixes, refactors, or UI enhancements
- Share security findings privately through the security policy

## Development Setup

1. Fork the repository
2. Clone your fork locally
3. Install frontend dependencies:
   ```bash
   npm install
   ```
4. Install Python dependencies:
   ```bash
   python -m pip install -r requirements.txt
   ```
5. Create a local environment file:
   ```bash
   cp .env.example .env
   ```
6. Start the development server:
   ```bash
   npm run dev
   ```

## Pull Request Guidelines

- Keep changes focused and well-scoped
- Follow existing coding style and project conventions
- Include relevant documentation updates where necessary
- Verify that the app still runs locally before submitting
- Write concise commit messages and explain the reasoning behind your changes

## Code Review Expectations

- Pull requests should be reviewed for correctness, clarity, and maintainability
- Security-sensitive changes should include explicit reasoning and testing notes
- Avoid introducing breaking changes without prior discussion

## Community Expectations

Please be respectful, collaborative, and constructive in all interactions.
