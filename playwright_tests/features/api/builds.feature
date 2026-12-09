@api
Feature: Builds API
  As an API consumer
  I want to read and create character builds
  So that I can use them in my own tools

  Scenario: Get all builds
    When I request all builds
    Then the response status is 200
    And the response contains the builds "thief, knight, mage, brigadier"

  Scenario Outline: Get the <build> build
    When I request the build "<build>"
    Then the response status is 200
    And the build "<build>" has the following stats:
      | strength | <strength> |
      | agility  | <agility>  |
      | wisdom   | <wisdom>   |
      | magic    | <magic>    |

    Examples:
      | build     | strength | agility | wisdom | magic |
      | thief     | 1        | 6       | 2      | 1     |
      | knight    | 6        | 2       | 1      | 1     |
      | mage      | 0        | 1       | 3      | 6     |
      | brigadier | 3        | 1       | 6      | 1     |

  Scenario: Requesting an unknown build returns 404
    When I request the build "necromancer"
    Then the response status is 404
    And the error message is "Build 'necromancer' not found"

  Scenario: Create a valid custom build
    Given a unique build name
    When I create a build with the following stats:
      | strength | 2 |
      | agility  | 3 |
      | wisdom   | 3 |
      | magic    | 2 |
    Then the response status is 201
    And the created build has the following stats:
      | strength | 2 |
      | agility  | 3 |
      | wisdom   | 3 |
      | magic    | 2 |
    And the created build can be retrieved

  Scenario Outline: Creating a build with <reason> returns 400
    Given a unique build name
    When I create a build with the following stats:
      | strength | <strength> |
      | agility  | <agility>  |
      | wisdom   | <wisdom>   |
      | magic    | <magic>    |
    Then the response status is 400
    And the error message is "<error>"

    Examples:
      | reason              | strength | agility | wisdom | magic | error                                  |
      | a negative stat     | -1       | 0       | 0      | 0     | 'strength' cannot be negative          |
      | a stat above 10     | 11       | 0       | 0      | 0     | 'strength' cannot exceed 10            |
      | a decimal stat      | 1.5      | 0       | 0      | 0     | 'strength' must be an integer          |
      | a stat sum above 10 | 3        | 3       | 3      | 2     | The sum of all stats cannot exceed 10  |

  Scenario: Creating a build without a build object returns 400
    When I send a create build request without a build object
    Then the response status is 400
    And the error message is "Request body must contain a 'build' object"

  Scenario: Creating a build with an existing name returns 409
    When I create a build named "Knight" with the following stats:
      | strength | 1 |
      | agility  | 1 |
      | wisdom   | 1 |
      | magic    | 1 |
    Then the response status is 409
    And the error message is "Build name 'knight' already exists"
