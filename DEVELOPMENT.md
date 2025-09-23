# HoopKing Development Workflow

## Before Implementing New Features
1. Consult @tech-lead for architectural approach
2. Get @ux-expert input on user experience design
3. Implement feature following guidance
4. Request @code-reviewer analysis before testing
5. Final @all-agents review before production

## Quality Gates
- No 🔴 Critical issues from Code Reviewer
- No usability blockers from UX Expert
- Architecture approved by Tech Lead
- All accessibility requirements met
- Performance budgets maintained

## Agent Specializations
- **Code Reviewer**: Security, performance, maintainability
- **UX Expert**: User experience, accessibility, design systems
- **Tech Lead**: Architecture, tools, scalability, innovation

## Quick Commands
- `@code-reviewer` - Code quality and security review
- `@ux-expert` - Design and user experience review
- `@tech-lead` - Architecture and performance review
- `@all-agents` - Full review from all three agents

## Review Sequence
1. Tech Lead: Architecture and approach validation
2. Code Reviewer: Implementation quality check
3. UX Expert: User experience and design compliance
4. Final: Cross-agent issue resolution

## Example Usage
```bash
# Review a new component
@code-reviewer Please review this character creation component for security and performance issues.

# Get UX feedback
@ux-expert Evaluate this workout logging flow for mobile usability and athletic motivation.

# Architecture guidance
@tech-lead Should we use WebSockets or Server-Sent Events for real-time heart rate monitoring?

# Full review
@all-agents Complete review of the AI coaching chat interface implementation.
```

## HoopKing-Specific Considerations

### Character System Development
- Tech Lead: AI model integration strategies
- UX Expert: Gaming UI and athletic identity visualization
- Code Reviewer: Data security for personal athletic profiles

### AI Coaching Features
- Tech Lead: Claude 4 Sonnet optimization and voice processing
- UX Expert: Conversational UI and voice interaction design
- Code Reviewer: AI response validation and safety measures

### Wearable Integration
- Tech Lead: Multi-device data fusion architecture
- UX Expert: Real-time data presentation and notifications
- Code Reviewer: Health data privacy and API security

### Performance Requirements
- AI Response Time: <1.5 seconds
- Voice Transcription: <300ms delay
- App Load Time: <2 seconds
- Global Response: <100ms worldwide