@ui @play
Feature: Character creation
  As a player
  I want to create a character with a name and a build
  So that I can start my adventure

  Background:
    Given I am on the play page

  Scenario Outline: Choosing the <build> build shows the matching stats
    When I select the "<build>" build
    Then the character has the following stats:
      | Strength | <strength> |
      | Agility  | <agility>  |
      | Wisdom   | <wisdom>   |
      | Magic    | <magic>    |

    Examples:
      | build     | strength | agility | wisdom | magic |
      | thief     | 1        | 6       | 2      | 1     |
      | knight    | 6        | 2       | 1      | 1     |
      | mage      | 0        | 1       | 3      | 6     |
      | brigadier | 3        | 1       | 6      | 1     |

  Scenario Outline: A name of <description> is rejected
    When I enter "<name>" as character name
    And I start the adventure
    Then I see the validation message "<message>"
    And the adventure has not started

    Examples:
      | description   | name                  | message                                  |
      | 0 characters  |                       | Name must be at least 3 characters       |
      | 2 characters  | Ab                    | Name must be at least 3 characters       |
      | 21 characters | Abcdefghijklmnopqrstu | Name cannot be longer than 20 characters |

  Scenario Outline: A name of <description> is accepted
    When I create a character named "<name>" with the "knight" build
    Then the adventure has started
    And the character card shows the name "<name>"

    Examples:
      | description   | name                 |
      | 3 characters  | Abc                  |
      | 20 characters | Abcdefghijklmnopqrst |
