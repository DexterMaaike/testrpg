@ui @inventory
Feature: Inventory
  As a player
  I want to drag items from my bag onto equipment slots
  So that my character is fully equipped

  Background:
    Given I am on the inventory page

  Scenario Outline: The bag holds the four different items of the <build> build
    When I select the "<build>" build in the inventory
    Then the bag contains 4 items
    And the bag contains 2 items of type "weapon"
    And the bag contains 2 items of type "armor"
    And the bag contains each of these items once:
      | <weapon>          |
      | <upgraded_weapon> |
      | <armor>           |
      | <upgraded_armor>  |

    Examples:
      | build     | weapon      | upgraded_weapon | armor           | upgraded_armor |
      | thief     | knife       | katana          | leather_armor   | silver_armor   |
      | knight    | knife       | longsword       | partial_plate   | full_plate     |
      | brigadier | bronze_mace | hammer          | brigadier_armor | silver_armor   |

    # KNOWN BUG: the mage's base weapon and upgraded weapon are both "staff".
    # @fail marks this example as expected to fail, so the pipeline stays green.
    # Once the bug is fixed, Playwright reports "expected to fail, but passed":
    # then put the real upgraded weapon in the table and remove both tags.
    @known-bug @fail
    Examples: Mage (known bug: two weapons named "staff")
      | build | weapon | upgraded_weapon | armor | upgraded_armor |
      | mage  | staff  | staff           | cloak | silver_armor   |

  # Workaround while the bug exists: both staffs are tested by selecting them by their
  # position in the bag. Remove this scenario once the mage has two different weapons.
  @known-bug
  Scenario: Both mage weapons can be equipped while they share the same name
    Given I select the "mage" build in the inventory
    And the bag contains 2 items named "staff"
    When I drag the 2nd "staff" in the bag onto the "weapon-2" slot
    Then the "weapon-2" slot contains "staff"
    And the bag contains 1 item named "staff"
    When I drag the 1st "staff" in the bag onto the "weapon-1" slot
    Then the "weapon-1" slot contains "staff"
    And the bag contains 0 items named "staff"
    And the bag contains 0 items of type "weapon"

  Scenario: Equipping a weapon in a weapon slot
    When I drag "knife" onto the "weapon-1" slot
    Then the "weapon-1" slot contains "knife"
    And the bag no longer contains the item "knife"
    And I see a success toast "Knife equipped!"

  Scenario: Equipping armor in an armor slot
    When I drag "leather_armor" onto the "armor-1" slot
    Then the "armor-1" slot contains "leather_armor"
    And the bag no longer contains the item "leather_armor"
    And I see a success toast "Leather Armor equipped!"

  Scenario: An item cannot be equipped in a slot of the wrong type
    When I drag "knife" onto the "armor-1" slot
    Then I see an error toast "A weapon cannot be equipped in the armor slot."
    And the bag contains the item "knife"
    And the "armor-1" slot is empty

  Scenario: An item cannot be equipped in an occupied slot
    Given I have dragged "knife" onto the "weapon-1" slot
    When I drag "katana" onto the "weapon-1" slot
    Then I see an error toast "This slot is already occupied."
    And the bag contains the item "katana"

  Scenario: Equipping all four items empties the bag
    When I drag "knife" onto the "weapon-1" slot
    And I drag "katana" onto the "weapon-2" slot
    And I drag "leather_armor" onto the "armor-1" slot
    And I drag "silver_armor" onto the "armor-2" slot
    Then the bag shows the message "All items equipped"

  Scenario: Switching builds resets the equipment
    Given I have dragged "knife" onto the "weapon-1" slot
    When I select the "mage" build in the inventory
    Then the "weapon-1" slot is empty
    And the bag contains 4 items
