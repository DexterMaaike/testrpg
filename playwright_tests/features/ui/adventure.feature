@ui @play
Feature: Adventure tasks
  As a player
  I want to complete tasks
  So that my character levels up

  Background:
    Given I have created a character named "Testcoder" with the "knight" build

  Scenario Outline: Completing the <task> task levels up the character
    When I complete the <task> task
    Then the character is level 2
    And the <task> task shows the confirmation "<confirmation>"
    And the <task> task is disabled
    And I see a success toast "<toast>"

    Examples:
      | task   | confirmation               | toast                             |
      | click  | Great job! You levelled up | Click challenge complete! +1 Level |
      | upload | File selected, level up!   | File received! +1 Level           |
      | typer  | Dolar sit amet!            | Spell cast! +1 Level              |
      | slider | Slid to the next level!    | Balance mastered! +1 Level        |

  Scenario: Completing all tasks reaches the maximum level
    When I complete the click task
    And I complete the upload task
    And I complete the typer task
    And I complete the slider task
    Then the character is level 5
    And I see the max level message

  Scenario: A toast disappears automatically after 3 seconds
    When I complete the click task
    Then I see a success toast "Click challenge complete! +1 Level"
    And the toast "Click challenge complete! +1 Level" disappears within 4 seconds

  @bonus
  Scenario: Berserk mode maxes out the stats on every level up
    When I type "all your base are belong to us" in the typer task
    And I complete the click task
    Then the character has the following stats:
      | Strength | 10 |
      | Agility  | 10 |
      | Wisdom   | 10 |
      | Magic    | 10 |
